"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OdataService = void 0;
const common_1 = require("@nestjs/common");
const BigIntPerser_1 = require("../config/lib/BigIntPerser");
const prisma_service_1 = require("../config/services/prisma/prisma.service");
const BatchQueryBuilder_1 = require("../middleware/BatchQueryBuilder");
let OdataService = class OdataService {
    prisma = new prisma_service_1.PrismaService();
    async getAll(entity, req, isbatch, batchQuery) {
        let host = req.get('host');
        let protocol = req.protocol;
        const model = this.prisma[entity.toLowerCase()];
        if (!model)
            throw new common_1.NotFoundException(`Entity ${entity} not found in ${req.method}`);
        try {
            const data = await model.findMany(isbatch ? batchQuery : req.prismaQuery);
            return {
                '@odata.context': `${protocol}://${host}/odata/v3/$metadata#${entity}`,
                value: (0, BigIntPerser_1.serializeBigInt)(data) ?? [],
                '@count': req.showCount ? await model.count() : undefined,
            };
        }
        catch (error) {
            throw new common_1.BadRequestException({
                message: `Failed to get record in '${entity}'`,
                error: error.message,
            });
        }
    }
    async getOne(entity, id, req) {
        let host = req.get('host');
        let protocol = req.protocol;
        const model = this.prisma[entity.toLowerCase()];
        if (!model)
            throw new common_1.NotFoundException(`Entity ${entity} not found in ${req.method}`);
        else if (!id)
            throw new common_1.BadRequestException(`Entity ${entity} not found in ${req.method}`);
        try {
            const data = await model.findUnique(req.prismaQuery);
            return {
                '@odata.context': `${protocol}://${host}/odata/v3/$metadata#${entity}(${id})`,
                value: (0, BigIntPerser_1.serializeBigInt)(data) ?? [],
            };
        }
        catch (error) {
            throw new common_1.BadRequestException({
                message: `Failed to get record in '${entity}'`,
                error: error.message,
            });
        }
    }
    async create(entity, req, isbatch, batchBody) {
        let host = req.get('host');
        let protocol = req.protocol;
        const model = this.prisma[entity.toLowerCase()];
        if (!model) {
            throw new common_1.NotFoundException(`Entity ${entity} not found`);
        }
        if (req.id)
            throw new common_1.MethodNotAllowedException({
                error: `${entity}(${req.id}) not allowed in ${req.method}`,
                statusCode: 405,
            });
        try {
            const data = await model.create({
                data: isbatch ? batchBody[0] : req.body,
            });
            return {
                '@odata.context': `${protocol}://${host}/odata/v3/$metadata#${entity}`,
                value: (0, BigIntPerser_1.serializeBigInt)(data) ?? [],
            };
        }
        catch (error) {
            throw new common_1.BadRequestException({
                message: `Failed to create record in '${entity}'`,
                error: error.message,
            });
        }
    }
    async update(entity, id, req, isBatch, batchBody) {
        const model = this.prisma[entity.toLowerCase()];
        let host = req.get('host');
        let protocol = req.protocol;
        if (!model)
            throw new common_1.NotFoundException(`Entity ${entity} not found in ${req.method}`);
        else if (!id)
            throw new common_1.BadRequestException(`Entity ${entity} not found in ${req.method}`);
        try {
            const data = await model.update({
                where: { id: Number(id) },
                data: isBatch ? batchBody[0] : req.body,
            });
            return {
                '@odata.context': `${protocol}://${host}/odata/v3/$metadata#${entity}${`(${id})`}`,
                value: (0, BigIntPerser_1.serializeBigInt)(data) ?? [],
            };
        }
        catch (error) {
            if (error.meta?.cause) {
                throw new common_1.BadRequestException({ error: error.meta.cause });
            }
            throw new common_1.BadRequestException({ error: error.message });
        }
    }
    async delete(entity, id, req) {
        const model = this.prisma[entity.toLowerCase()];
        if (!model)
            throw new common_1.NotFoundException(`Entity ${entity} not found in ${req.method}`);
        else if (!id)
            throw new common_1.BadRequestException(`Entity ${entity} not found in ${req.method}`);
        try {
            const data = await model.delete({
                where: { id: Number(id) },
            });
            return {
                '@odata.context': `${req.protocol}://${req.get('host')}/odata/v3/$metadata#${entity}${`(${id})`}`,
                value: (0, BigIntPerser_1.serializeBigInt)(data) ?? [],
            };
        }
        catch (error) {
            if (error.meta?.cause) {
                throw new common_1.BadRequestException({ error: error.meta.cause });
            }
            throw new common_1.BadRequestException({ error: error.message });
        }
    }
    async batchCall(body, req) {
        if (!Array.isArray(body)) {
            return { error: 'Batch request must be an array of operations' };
        }
        const results = await Promise.all(body.map(async (item) => {
            try {
                const method = item.method?.toUpperCase();
                const bodyPayload = item.body ?? {};
                let result;
                const { prismaQuery, id, entity } = BatchQueryBuilder_1.BatchQueryBuilder.parse(item.entity);
                switch (method) {
                    case 'GET':
                        result = await this.getAll(entity, req, true, prismaQuery);
                        break;
                    case 'POST':
                        result = await this.create(entity, req, true, bodyPayload);
                        break;
                    case 'PUT':
                        result =
                            id && (await this.update(entity, id, req, true, bodyPayload));
                        break;
                    case 'DELETE':
                        result = id && (await this.delete(entity, id, req));
                        break;
                    default:
                        result = { error: `Unsupported method ${method}` };
                }
                return {
                    id: String(item.id),
                    method: method,
                    status: 200,
                    headers: { 'content-type': req.headers['content-type'] },
                    body: result,
                };
            }
            catch (err) {
                return {
                    id: String(item.id),
                    method: item.method,
                    status: err.status || 500,
                    headers: { 'content-type': 'application/json' },
                    body: { error: err.message || 'Unknown error' },
                };
            }
        }));
        return { responses: results };
    }
};
exports.OdataService = OdataService;
exports.OdataService = OdataService = __decorate([
    (0, common_1.Injectable)()
], OdataService);
//# sourceMappingURL=odata.service.js.map