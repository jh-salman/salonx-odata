import {
  Injectable,
  NotFoundException,
  BadRequestException,
  MethodNotAllowedException,
} from '@nestjs/common';
import { serializeBigInt } from 'src/config/lib/BigIntPerser';
import { PrismaService } from 'src/config/services/prisma/prisma.service';
import { BatchQueryBuilder } from 'src/middleware/BatchQueryBuilder';
@Injectable()
export class OdataService {
  private prisma = new PrismaService();
  async getAll(entity: string, req?: any, isbatch?: boolean, batchQuery?: any) {
    let host = req.get('host');
    let protocol = req.protocol;
    const model = this.prisma[entity.toLowerCase()];
    if (!model)
      throw new NotFoundException(
        `Entity ${entity} not found in ${req.method}`,
      );

    try {
      // this.prisma.customers.findMany({
      //   where: {
      //     is_active: {'e':1}
      //   }
      // })
      // return req.prismaQuery
      // return req.prismaQuery;
      const data = await model.findMany(isbatch ? batchQuery : req.prismaQuery);

      return {
        '@odata.context': `${protocol}://${host}/odata/v3/$metadata#${entity}`,
        value: serializeBigInt(data) ?? [],
        '@count': req.showCount ? await model.count() : undefined,
      };
    } catch (error) {
      throw new BadRequestException({
        message: `Failed to get record in '${entity}'`,
        error: error.message,
      });
    }
  }

  async getOne(entity: string, id: string, req?: any) {
    let host = req.get('host');
    let protocol = req.protocol;
    const model = this.prisma[entity.toLowerCase()];
    if (!model)
      throw new NotFoundException(
        `Entity ${entity} not found in ${req.method}`,
      );
    else if (!id)
      throw new BadRequestException(
        `Entity ${entity} not found in ${req.method}`,
      );

    try {
      const data = await model.findUnique(req.prismaQuery);

      return {
        '@odata.context': `${protocol}://${host}/odata/v3/$metadata#${entity}(${id})`,
        value: serializeBigInt(data) ?? [],
      };
    } catch (error) {
      throw new BadRequestException({
        message: `Failed to get record in '${entity}'`,
        error: error.message,
      });
    }
  }

  async create(entity: string, req: any, isbatch?: boolean, batchBody?: any) {
    let host = req.get('host');
    let protocol = req.protocol;
    const model = this.prisma[entity.toLowerCase()];
    if (!model) {
      throw new NotFoundException(`Entity ${entity} not found`);
    }

    if (req.id)
      throw new MethodNotAllowedException({
        error: `${entity}(${req.id}) not allowed in ${req.method}`,
        statusCode: 405,
      });

    try {
      const data = await model.create({
        data: isbatch ? batchBody[0] : req.body,
      });

      return {
        '@odata.context': `${protocol}://${host}/odata/v3/$metadata#${entity}`,
        value: serializeBigInt(data) ?? [],
      };
    } catch (error) {
      throw new BadRequestException({
        message: `Failed to create record in '${entity}'`,
        error: error.message,
      });
    }
  }

  async update(
    entity: string,
    id: string,
    req: any,
    isBatch?: boolean,
    batchBody?: any,
  ) {
    const model = this.prisma[entity.toLowerCase()];
    let host = req.get('host');
    let protocol = req.protocol;
    if (!model)
      throw new NotFoundException(
        `Entity ${entity} not found in ${req.method}`,
      );
    else if (!id)
      throw new BadRequestException(
        `Entity ${entity} not found in ${req.method}`,
      );

    try {
      const data = await model.update({
        where: { id: Number(id) },
        data: isBatch ? batchBody[0] : req.body,
      });

      return {
        '@odata.context': `${protocol}://${host}/odata/v3/$metadata#${entity}${`(${id})`}`,
        value: serializeBigInt(data) ?? [],
      };
    } catch (error) {
      if (error.meta?.cause) {
        throw new BadRequestException({ error: error.meta.cause });
      }
      throw new BadRequestException({ error: error.message });
    }
  }

  async delete(entity: string, id: string, req: any) {
    const model = this.prisma[entity.toLowerCase()];
    if (!model)
      throw new NotFoundException(
        `Entity ${entity} not found in ${req.method}`,
      );
    else if (!id)
      throw new BadRequestException(
        `Entity ${entity} not found in ${req.method}`,
      );
    try {
      const data = await model.delete({
        where: { id: Number(id) },
      });

      return {
        '@odata.context': `${req.protocol}://${req.get(
          'host',
        )}/odata/v3/$metadata#${entity}${`(${id})`}`,
        value: serializeBigInt(data) ?? [],
      };
    } catch (error) {
      if (error.meta?.cause) {
        throw new BadRequestException({ error: error.meta.cause });
      }
      throw new BadRequestException({ error: error.message });
    }
  }

  // =========== $batch ==============

  async batchCall(body: any[], req: any) {
    if (!Array.isArray(body)) {
      return { error: 'Batch request must be an array of operations' };
    }

    const results = await Promise.all(
      body.map(async (item: any) => {
        try {
          const method = item.method?.toUpperCase();
          const bodyPayload = item.body ?? {};
          let result: any;
          const { prismaQuery, id, entity } = BatchQueryBuilder.parse(
            item.entity,
          );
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
        } catch (err) {
          return {
            id: String(item.id),
            method: item.method,
            status: err.status || 500,
            headers: { 'content-type': 'application/json' },
            body: { error: err.message || 'Unknown error' },
          };
        }
      }),
    );

    return { responses: results };
  }
}
