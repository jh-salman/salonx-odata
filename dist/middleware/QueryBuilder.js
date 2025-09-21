"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryBuilder = void 0;
const common_1 = require("@nestjs/common");
let QueryBuilder = class QueryBuilder {
    use(req, res, next) {
        const query = {};
        const paramsParts = req.path.split('/').filter(Boolean);
        if (paramsParts.length >= 3) {
            let entityPart = paramsParts[2];
            let entity = entityPart;
            let id = undefined;
            if (req.query) {
                const { $select, $filter, $top, $skip, $orderby, $expand, $count } = req.query;
                const filtersArray = Array.isArray($filter)
                    ? $filter
                    : $filter
                        ? [$filter]
                        : [];
                const validFilter = filtersArray.filter((rm_filed) => rm_filed && rm_filed.trim() !== '');
                console.log(typeof validFilter[0], 'valid filter');
                if ($select)
                    query.select = this.parseSelect($select);
                if ($filter)
                    query.where = this.parseFilter(String(validFilter));
                if ($top)
                    query.take = Number($top);
                if ($skip)
                    query.skip = Number($skip);
                if ($orderby)
                    query.orderBy = this.parseOrderBy($orderby);
                if ($expand) {
                    const expandObj = this.parseExpand($expand);
                    if (query.select)
                        query.select = { ...query.select, ...expandObj };
                    else
                        query.include = expandObj;
                }
            }
            const match = entityPart.match(/^(\w+)\((\d+)\)$/);
            if (match) {
                entity = match[1];
                id = match[2];
            }
            else if (paramsParts[3]) {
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
    parseSelect(selectStr) {
        const fields = selectStr.split(',').map((filed) => filed.trim());
        const select = {};
        fields.forEach((selectTable) => (select[selectTable] = true));
        return select;
    }
    parseOrderBy(orderByStr) {
        const [field, direction] = orderByStr.split(' ');
        return { [field]: direction?.toLowerCase() === 'desc' ? 'desc' : 'asc' };
    }
    parseFilter(filterStr) {
        const logicalOperator = filterStr?.includes(' or ') ? 'OR' : 'AND';
        const conditions = logicalOperator === 'AND'
            ? filterStr.split(' and ')
            : filterStr.split(' or ');
        const prismaConditions = conditions
            .map((cond) => {
            cond = cond.trim();
            const containsMatch = cond.match(/\(*\s*contains\(tolower\((\w+)\),\s*'([^']+)'\)\s*\)*/i);
            if (containsMatch) {
                const field = containsMatch[1];
                const value = containsMatch[2];
                return { [field]: { contains: value.toLowerCase() } };
            }
            const match = cond.match(/^(\w+)\s+(eq|ne|gt|ge|lt|le)\s+(.+)$/);
            if (!match)
                return null;
            const [, field, op, rawValue] = match;
            let value = rawValue.trim().replace(/^'(.+)'$/, '$1');
            if (!isNaN(Number(value)))
                value = Number(value);
            else if (/^true$/i.test(value))
                value = 1;
            else if (/^false$/i.test(value))
                value = 0;
            const prismaOp = op === 'eq'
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
    parseExpand(expandStr) {
        const include = {};
        const splitTopLevel = (str) => {
            const parts = [];
            let depth = 0, current = '';
            for (const char of str) {
                if (char === '(')
                    depth++;
                if (char === ')')
                    depth--;
                if (char === ',' && depth === 0) {
                    parts.push(current);
                    current = '';
                }
                else
                    current += char;
            }
            if (current)
                parts.push(current);
            return parts.map((p) => p.trim());
        };
        const parsePart = (str) => {
            const nestedPath = str.match(/^(\w+)(?:\(\$expand=(.+)\))?$/);
            if (!nestedPath)
                return;
            const [, relation, inner] = nestedPath;
            if (inner) {
                const innerParsed = Object.assign({}, ...splitTopLevel(inner).map(parsePart));
                return { [relation]: { include: innerParsed } };
            }
            return { [relation]: true };
        };
        Object.assign(include, ...splitTopLevel(expandStr).map(parsePart));
        console.log(include, 'includ');
        return include;
    }
};
exports.QueryBuilder = QueryBuilder;
exports.QueryBuilder = QueryBuilder = __decorate([
    (0, common_1.Injectable)()
], QueryBuilder);
//# sourceMappingURL=QueryBuilder.js.map