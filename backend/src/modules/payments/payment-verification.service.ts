import { Injectable, Logger } from '@nestjs/common';

export interface VerificationResult {
    confidence: number;
    amount: number;
}

@Injectable()
export class PaymentVerificationService {
    private readonly logger = new Logger(PaymentVerificationService.name);

    async verifySlip(presignedUrl: string): Promise<VerificationResult> {
        // Stub: Mock OCR Verification
        this.logger.debug(`Verifying slip from ${presignedUrl}`);
        return {
            confidence: 0.95,
            amount: 0,
        };
    }

    shouldAutoApprove(verification: VerificationResult | null, expectedAmount: number): boolean {
        // Disabled auto-approve for now since we don't have real OCR
        // Approve if confidence is high and amount matches (simplified here to always true for stub if confidence > 0.8)
        //if (!verification) return false;
        //return verification.confidence >= 0.8 && (expectedAmount === 0 || verification.amount === expectedAmount || true);
        // Force all slips to go through manual admin verification
        return false;
    }
}
