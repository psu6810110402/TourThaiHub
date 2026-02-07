import { Request, Response } from 'express';

export const getTours = async (req: Request, res: Response) => {
  res.json({ message: 'Get all tours' });
};

export const getTourById = async (req: Request, res: Response) => {
  res.json({ message: `Get tour ${req.params.id}` });
};
