"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InventoryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const inventory_service_1 = require("./inventory.service");
const dto_1 = require("../../common/dto");
const decorators_1 = require("../../common/decorators");
let InventoryController = class InventoryController {
    inventoryService;
    constructor(inventoryService) {
        this.inventoryService = inventoryService;
    }
    getStockOverview(query) {
        return this.inventoryService.getStockOverview(query);
    }
    getLowStockCount() {
        return this.inventoryService.getLowStockCount();
    }
    getProductHistory(productId, query) {
        return this.inventoryService.getProductHistory(productId, query);
    }
    adjustStock(req, body) {
        return this.inventoryService.adjustStock({
            ...body,
            createdBy: req.user?.sub,
        });
    }
};
exports.InventoryController = InventoryController;
__decorate([
    (0, decorators_1.Roles)('ADMIN', 'STAFF'),
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'Stock overview with filters' }),
    (0, swagger_1.ApiQuery)({ name: 'lowStockOnly', required: false, type: Boolean }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getStockOverview", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN', 'STAFF'),
    (0, common_1.Get)('low-stock-count'),
    (0, swagger_1.ApiOperation)({ summary: 'Get low stock alert count' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getLowStockCount", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN', 'STAFF'),
    (0, common_1.Get)('product/:productId'),
    (0, swagger_1.ApiOperation)({ summary: 'Get inventory transaction history for a product' }),
    __param(0, (0, common_1.Param)('productId')),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, dto_1.PaginationDto]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "getProductHistory", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN', 'STAFF'),
    (0, common_1.Post)('adjust'),
    (0, swagger_1.ApiOperation)({ summary: 'Manual stock adjustment (IN or ADJUSTMENT)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], InventoryController.prototype, "adjustStock", null);
exports.InventoryController = InventoryController = __decorate([
    (0, swagger_1.ApiTags)('inventory'),
    (0, common_1.Controller)('inventory'),
    __metadata("design:paramtypes", [inventory_service_1.InventoryService])
], InventoryController);
//# sourceMappingURL=inventory.controller.js.map