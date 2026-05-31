import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodTypeAny } from 'zod';

export const validate =
  (schema: ZodTypeAny) =>
  (req: Request, res: Response, next: NextFunction) => {
      try {
          schema.parse({
              body: req.body,
              query: req.query,
              params: req.params,
          });
          next();
      } catch (err) {
          if (err instanceof ZodError) {
              return res.status(400).json({
                  success: false,
                  message: 'Validation failed',
                  errors: err.issues.map((issue) => ({
                      path: issue.path.join('.'),
                      message: issue.message,
                  })),
              });
          }
          next(err);
      }
  };
