import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

export enum TelegramErrorType {
  PERMANENT = 'PERMANENT',
  TEMPORARY = 'TEMPORARY',
  UNKNOWN = 'UNKNOWN',
}

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private readonly botToken: string;
  private readonly baseUrl: string;

  constructor(private configService: ConfigService) {
    this.botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN') || '';
    this.baseUrl = `https://api.telegram.org/bot${this.botToken}`;
  }

  async sendMessage(chatId: string, text: string): Promise<any> {
    if (!this.botToken) {
      this.logger.warn('TELEGRAM_BOT_TOKEN is not configured. Skipping notification.');
      return;
    }

    try {
      const truncatedText = this.truncateMessage(text);
      const response = await axios.post(`${this.baseUrl}/sendMessage`, {
        chat_id: chatId,
        text: truncatedText,
        parse_mode: 'HTML',
      });
      return response.data;
    } catch (error) {
      this.handleTelegramError(error);
      throw error;
    }
  }

  private truncateMessage(text: string): string {
    const MAX_LENGTH = 4096;
    if (text.length <= MAX_LENGTH) return text;

    const indicator = '\n\n<i>[Message truncated...]</i>';
    return text.substring(0, MAX_LENGTH - indicator.length) + indicator;
  }

  private handleTelegramError(error: any) {
    const status = error.response?.status;
    const description = error.response?.data?.description || error.message;

    if (status === 401 || status === 403) {
      this.logger.error(`Critical Telegram Error (${status}): ${description}`);
    } else if (status === 429) {
      this.logger.warn(`Telegram Rate Limit Exceeded: ${description}`);
    } else {
      this.logger.error(`Telegram Notification Failed: ${description}`);
    }
  }

  classifyError(error: any): TelegramErrorType {
    const status = error.response?.status;
    if (status === 401 || status === 403) return TelegramErrorType.PERMANENT;
    if (status === 400) {
      const description = error.response?.data?.description?.toLowerCase() || '';
      if (description.includes('chat_id') || description.includes('message_text')) {
        return TelegramErrorType.PERMANENT;
      }
      return TelegramErrorType.TEMPORARY;
    }
    if (status === 429 || status >= 500) return TelegramErrorType.TEMPORARY;
    
    // Network errors
    if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT' || error.code === 'ENOTFOUND') {
      return TelegramErrorType.TEMPORARY;
    }

    return TelegramErrorType.UNKNOWN;
  }
}
