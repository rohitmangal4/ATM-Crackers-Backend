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
exports.OrdersController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const orders_service_1 = require("./orders.service");
const dto_1 = require("../../common/dto");
const decorators_1 = require("../../common/decorators");
let OrdersController = class OrdersController {
    ordersService;
    constructor(ordersService) {
        this.ordersService = ordersService;
    }
    findAll(query) {
        return this.ordersService.findAll(query);
    }
    getStats() {
        return this.ordersService.getOrderStats();
    }
    findOne(id) {
        return this.ordersService.findOne(id);
    }
    updateStatus(id, body) {
        return this.ordersService.updateStatus(id, body.status);
    }
    findMyOrders(req, query) {
        return this.ordersService.findMyOrders(req.user.sub, query);
    }
    trackOrder(orderNumber) {
        return this.ordersService.findByOrderNumber(orderNumber);
    }
    checkout(req, body) {
        return this.ordersService.createOnlineOrder(req.user.sub, body);
    }
    getCart(req) {
        return this.ordersService.getCart(req.user.sub);
    }
    addToCart(req, body) {
        return this.ordersService.addToCart(req.user.sub, body.productId, body.quantity);
    }
    updateCartItem(req, body) {
        return this.ordersService.updateCartItem(req.user.sub, body.productId, body.quantity);
    }
    removeFromCart(req, productId) {
        return this.ordersService.removeFromCart(req.user.sub, productId);
    }
    clearCart(req) {
        return this.ordersService.clearCart(req.user.sub);
    }
};
exports.OrdersController = OrdersController;
__decorate([
    (0, decorators_1.Roles)('ADMIN', 'STAFF'),
    (0, common_1.Get)(),
    (0, swagger_1.ApiOperation)({ summary: 'List all orders (admin)' }),
    (0, swagger_1.ApiQuery)({ name: 'status', required: false }),
    (0, swagger_1.ApiQuery)({ name: 'channel', required: false }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "findAll", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN', 'STAFF'),
    (0, common_1.Get)('stats'),
    (0, swagger_1.ApiOperation)({ summary: 'Get order statistics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getStats", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN', 'STAFF'),
    (0, common_1.Get)(':id'),
    (0, swagger_1.ApiOperation)({ summary: 'Get order by ID (admin)' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "findOne", null);
__decorate([
    (0, decorators_1.Roles)('ADMIN', 'STAFF'),
    (0, common_1.Patch)(':id/status'),
    (0, swagger_1.ApiOperation)({ summary: 'Update order status' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Get)('my/orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Get my orders (customer)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, dto_1.PaginationDto]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "findMyOrders", null);
__decorate([
    (0, decorators_1.Public)(),
    (0, common_1.Get)('track/:orderNumber'),
    (0, swagger_1.ApiOperation)({ summary: 'Track order by number' }),
    __param(0, (0, common_1.Param)('orderNumber')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "trackOrder", null);
__decorate([
    (0, common_1.Post)('checkout'),
    (0, swagger_1.ApiOperation)({ summary: 'Create online order (checkout)' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "checkout", null);
__decorate([
    (0, common_1.Get)('cart/me'),
    (0, swagger_1.ApiOperation)({ summary: 'Get my cart' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "getCart", null);
__decorate([
    (0, common_1.Post)('cart/add'),
    (0, swagger_1.ApiOperation)({ summary: 'Add to cart' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "addToCart", null);
__decorate([
    (0, common_1.Put)('cart/update'),
    (0, swagger_1.ApiOperation)({ summary: 'Update cart item quantity' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "updateCartItem", null);
__decorate([
    (0, common_1.Delete)('cart/remove/:productId'),
    (0, swagger_1.ApiOperation)({ summary: 'Remove from cart' }),
    __param(0, (0, common_1.Request)()),
    __param(1, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, String]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "removeFromCart", null);
__decorate([
    (0, common_1.Delete)('cart/clear'),
    (0, swagger_1.ApiOperation)({ summary: 'Clear cart' }),
    __param(0, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], OrdersController.prototype, "clearCart", null);
exports.OrdersController = OrdersController = __decorate([
    (0, swagger_1.ApiTags)('orders'),
    (0, common_1.Controller)('orders'),
    __metadata("design:paramtypes", [orders_service_1.OrdersService])
], OrdersController);
//# sourceMappingURL=orders.controller.js.map