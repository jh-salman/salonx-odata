import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class QueryBuilder implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const query: any = {};
    const paramsParts = req.path.split('/').filter(Boolean);

    if (paramsParts.length >= 3) {
      let entityPart = paramsParts[2];
      let entity = entityPart;
      let id: string | undefined = undefined;

      if (req.query) {
        const { $select, $filter, $top, $skip, $orderby, $expand, $count } =
          req.query;
        const filtersArray = Array.isArray($filter)
          ? $filter
          : $filter
            ? [$filter]
            : [];

        const validFilter = filtersArray.filter(
          (rm_filed: any) => rm_filed && rm_filed.trim() !== '',
        );
        console.log(typeof validFilter[0], 'valid filter');
        if ($select) query.select = this.parseSelect($select as string);
        if ($filter) query.where = this.parseFilter(String(validFilter) as string);
        if ($top) query.take = Number($top);
        if ($skip) query.skip = Number($skip);
        if ($orderby) query.orderBy = this.parseOrderBy($orderby as string);

        if ($expand) {
          const expandObj = this.parseExpand($expand as string);
          if (query.select) query.select = { ...query.select, ...expandObj };
          else query.include = expandObj;
        }
      }

      //  prefix and id
      const match = entityPart.match(/^(\w+)\((\d+)\)$/);
      if (match) {
        entity = match[1];
        id = match[2];
      } else if (paramsParts[3]) {
        id = paramsParts[3];
      }

      if (id) {
        query.where = query.where
          ? { AND: [{ id: BigInt(id) }, query.where] }
          : { id: BigInt(id) };
      }
      req['entity'] = entity;
      req['id'] = id;
      req['prismaQuery'] = query;
      req['showCount'] = req.query.$count === 'true' ? true : false;

      console.log(query, 'prisma');
    }

    next();
  }

  private parseSelect(selectStr: string) {
    const fields = selectStr.split(',').map((filed: any) => filed.trim());
    const select: any = {};
    fields.forEach((selectTable: any) => (select[selectTable] = true));
    return select;
  }

  private parseOrderBy(orderByStr: string) {
    const [field, direction] = orderByStr.split(' ');
    return { [field]: direction?.toLowerCase() === 'desc' ? 'desc' : 'asc' };
  }

  private parseFilter(filterStr: string): any {
    const logicalOperator = filterStr?.includes(' or ') ? 'OR' : 'AND';
    const conditions =
      logicalOperator === 'AND'
        ? filterStr.split(' and ')
        : filterStr.split(' or ');

    const prismaConditions = conditions
      .map((cond) => {
        cond = cond.trim();

        const containsMatch = cond.match(
          /\(*\s*contains\(tolower\((\w+)\),\s*'([^']+)'\)\s*\)*/i,
        );
        if (containsMatch) {
          const field = containsMatch[1];
          const value = containsMatch[2];
          return { [field]: { contains: value.toLowerCase() } };
        }

        const match = cond.match(/^(\w+)\s+(eq|ne|gt|ge|lt|le)\s+(.+)$/);
        if (!match) return null;
        const [, field, op, rawValue] = match;

        let value: any = rawValue.trim().replace(/^'(.+)'$/, '$1');
        if (!isNaN(Number(value))) value = Number(value);
        else if (/^true$/i.test(value)) value = 1;
        else if (/^false$/i.test(value)) value = 0;

        const prismaOp =
          op === 'eq'
            ? 'equals'
            : op === 'ne'
              ? 'not'
              : op === 'gt'
                ? 'gt'
                : op === 'ge'
                  ? 'gte'
                  : op === 'lt'
                    ? 'lt'
                    : 'lte';

        return { [field]: { [prismaOp]: value } };
      })
      .filter(Boolean);

    return prismaConditions.length === 1
      ? prismaConditions[0]
      : { [logicalOperator]: prismaConditions };
  }

  private parseExpand(expandStr: string): any {
    const include: any = {};

    const splitTopLevel = (str: string) => {
      const parts: string[] = [];
      let depth = 0,
        current = '';
      for (const char of str) {
        if (char === '(') depth++;
        if (char === ')') depth--;
        if (char === ',' && depth === 0) {
          parts.push(current);
          current = '';
        } else current += char;
      }
      if (current) parts.push(current);
      return parts.map((p) => p.trim());
    };

    const parsePart = (str: string): any => {
      const nestedPath = str.match(/^(\w+)(?:\(\$expand=(.+)\))?$/);
      if (!nestedPath) return;
      const [, relation, inner] = nestedPath;

      if (inner) {
        const innerParsed = Object.assign(
          {},
          ...splitTopLevel(inner).map(parsePart),
        );
        return { [relation]: { include: innerParsed } };
      }

      return { [relation]: true };
    };

    Object.assign(include, ...splitTopLevel(expandStr).map(parsePart));
    console.log(include, 'includ');
    return include;
  }
}
