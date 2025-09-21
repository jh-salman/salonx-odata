"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BatchQueryBuilder = void 0;
const BigIntPerser_1 = require("../config/lib/BigIntPerser");
class BatchQueryBuilder {
    static parse(url) {
        const [path, queryString] = url.split("?");
        const pathParts = path.split("/").filter(Boolean);
        let entity = pathParts[0] || "";
        let id;
        const entityIdMatch = entity.match(/^(\w+)\((\d+)\)$/);
        if (entityIdMatch) {
            entity = entityIdMatch[1];
            id = entityIdMatch[2];
        }
        else if (pathParts[1]) {
            id = pathParts[1];
        }
        const params = new URLSearchParams(queryString || "");
        const prismaQuery = {};
        if (params.has("$select"))
            prismaQuery.select = this.parseSelect(params.get("$select"));
        if (params.has("$filter"))
            prismaQuery.where = this.parseFilter(params.get("$filter"));
        if (params.has("$top"))
            prismaQuery.take = Number(params.get("$top"));
        if (params.has("$skip"))
            prismaQuery.skip = Number(params.get("$skip"));
        if (params.has("$orderby"))
            prismaQuery.orderBy = this.parseOrderBy(params.get("$orderby"));
        if (params.has("$expand"))
            prismaQuery.include = this.parseExpand(params.get("$expand"));
        if (id) {
            prismaQuery.where = prismaQuery.where
                ? { AND: [{ id: (0, BigIntPerser_1.serializeBigInt)(id) }, prismaQuery.where] }
                : { id: (0, BigIntPerser_1.serializeBigInt)(id) };
        }
        return { entity, id, prismaQuery };
    }
    static parseSelect(selectString) {
        const fields = selectString.split(",").map(field => field.trim());
        return Object.fromEntries(fields.map(field => [field, true]));
    }
    static parseOrderBy(orderByString) {
        const [field, direction] = orderByString.split(" ");
        return { [field]: direction?.toLowerCase() === "desc" ? "desc" : "asc" };
    }
    static parseFilter(filterString) {
        const operatorMap = {
            eq: "equals",
            ne: "not",
            gt: "gt",
            ge: "gte",
            lt: "lt",
            le: "lte"
        };
        const logicalOperator = filterString.includes(" or ") ? "OR" : "AND";
        const conditionsArray = logicalOperator === "AND" ? filterString.split(" and ") : filterString.split(" or ");
        const prismaConditions = conditionsArray.map(condition => {
            const match = condition.match(/^(\w+)\s+(eq|ne|gt|ge|lt|le)\s+(.+)$/);
            if (!match)
                return null;
            let [field, operator, rawValue] = match;
            let value = rawValue.trim().replace(/^'(.+)'$/, "$1");
            if (!isNaN(Number(value)))
                value = Number(value);
            else if (value.toLowerCase() === "true")
                value = true;
            else if (value.toLowerCase() === "false")
                value = false;
            if (operator === "eq" && typeof value === "string") {
                return { [field]: { contains: value } };
            }
            else {
                return { [field]: { [operatorMap[operator]]: value } };
            }
        }).filter(Boolean);
        return prismaConditions.length === 1 ? prismaConditions[0] : { [logicalOperator]: prismaConditions };
    }
    static parseExpand(expandString) {
        const include = {};
        const splitTopLevel = (input) => {
            const parts = [];
            let depth = 0;
            let currentPart = "";
            for (const char of input) {
                if (char === "(")
                    depth++;
                if (char === ")")
                    depth--;
                if (char === "," && depth === 0) {
                    parts.push(currentPart);
                    currentPart = "";
                }
                else {
                    currentPart += char;
                }
            }
            if (currentPart)
                parts.push(currentPart);
            return parts.map(part => part.trim());
        };
        const parsePart = (partString) => {
            const match = partString.match(/^(\w+)(\((.+)\))?$/);
            if (!match)
                return;
            const [_, relationName, __, inner] = match;
            if (inner) {
                return { [relationName]: { include: Object.assign({}, ...splitTopLevel(inner).map(parsePart)) } };
            }
            else {
                return { [relationName]: true };
            }
        };
        return Object.assign(include, ...splitTopLevel(expandString).map(parsePart));
    }
}
exports.BatchQueryBuilder = BatchQueryBuilder;
//# sourceMappingURL=BatchQueryBuilder.js.map