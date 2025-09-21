import { NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
export declare class QueryBuilder implements NestMiddleware {
    use(req: Request, res: Response, next: NextFunction): void;
    private parseSelect;
    private parseOrderBy;
    private parseFilter;
    private parseExpand;
}
