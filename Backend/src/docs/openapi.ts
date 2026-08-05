import { createDocument } from 'zod-openapi'
import { z } from 'zod'

import { registerSchema, loginSchema } from '../modules/auth/auth.schema.js'
import {
  createMenuItemSchema,
  updateMenuItemSchema,
  menuIdParamSchema,
  menuQuerySchema,
} from '../modules/menu/menu.schema.js'
import {
  createOrderSchema,
  updateOrderStatusSchema,
  orderIdParamSchema,
  orderQuerySchema,
} from '../modules/orders/orders.schema.js'
import {
  authResponseSchema,
  errorResponseSchema,
  menuItemResponseSchema,
  orderResponseSchema,
  paginatedEnvelope,
  successEnvelope,
  userResponseSchema,
} from './schemas.js'

const bearerAuth = { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } as const

const errorResponses = {
  '400': {
    description: 'Validation error',
    content: { 'application/json': { schema: errorResponseSchema } },
  },
  '401': {
    description: 'Not authenticated',
    content: { 'application/json': { schema: errorResponseSchema } },
  },
  '403': {
    description: 'Not authorized',
    content: { 'application/json': { schema: errorResponseSchema } },
  },
  '404': {
    description: 'Not found',
    content: { 'application/json': { schema: errorResponseSchema } },
  },
  '409': {
    description: 'Conflict',
    content: { 'application/json': { schema: errorResponseSchema } },
  },
}

/**
 * Typed loosely on purpose: `createDocument`'s precise return type
 * (`OpenAPIObject`) lives in an internal zod-openapi chunk file that
 * isn't part of its public export surface, so TypeScript can't emit a
 * portable declaration referencing it directly. Nothing downstream
 * needs more than "a JSON-serializable object" — it's handed straight
 * to `res.json()` and `swaggerUi.setup()`.
 */
export const openApiDocument = createDocument({
  openapi: '3.1.0',
  info: {
    title: 'Food Delivery Order Management API',
    version: '1.0.0',
    description:
      'REST API for menu browsing, order placement/tracking, and JWT authentication ' +
      'behind the Food Delivery Order Management frontend.',
  },
  servers: [{ url: '/api/v1', description: 'API v1' }],
  tags: [{ name: 'Auth' }, { name: 'Menu' }, { name: 'Orders' }],
  components: {
    securitySchemes: { bearerAuth },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Create a new account',
        requestBody: { content: { 'application/json': { schema: registerSchema } } },
        responses: {
          '201': {
            description: 'Account created',
            content: { 'application/json': { schema: successEnvelope(authResponseSchema) } },
          },
          ...errorResponses,
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Log in with email and password',
        requestBody: { content: { 'application/json': { schema: loginSchema } } },
        responses: {
          '200': {
            description: 'Logged in',
            content: { 'application/json': { schema: successEnvelope(authResponseSchema) } },
          },
          ...errorResponses,
        },
      },
    },
    '/auth/refresh-token': {
      post: {
        tags: ['Auth'],
        summary: 'Exchange the refresh token cookie for a new access token',
        description: 'Reads the httpOnly `refreshToken` cookie; rotates it on success.',
        responses: {
          '200': {
            description: 'New access token issued',
            content: {
              'application/json': {
                schema: successEnvelope(z.object({ accessToken: z.string() })),
              },
            },
          },
          ...errorResponses,
        },
      },
    },
    '/auth/logout': {
      post: {
        tags: ['Auth'],
        summary: 'Log out of the current device',
        responses: {
          '200': {
            description: 'Logged out',
            content: { 'application/json': { schema: successEnvelope(z.null()) } },
          },
        },
      },
    },
    '/auth/logout-all': {
      post: {
        tags: ['Auth'],
        summary: 'Log out of every device',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Logged out everywhere',
            content: { 'application/json': { schema: successEnvelope(z.null()) } },
          },
          ...errorResponses,
        },
      },
    },
    '/auth/profile': {
      get: {
        tags: ['Auth'],
        summary: 'Get the current authenticated user',
        security: [{ bearerAuth: [] }],
        responses: {
          '200': {
            description: 'Current user',
            content: { 'application/json': { schema: successEnvelope(userResponseSchema) } },
          },
          ...errorResponses,
        },
      },
    },

    '/menu': {
      get: {
        tags: ['Menu'],
        summary: 'List menu items',
        requestParams: { query: menuQuerySchema },
        responses: {
          '200': {
            description: 'Menu items',
            content: { 'application/json': { schema: paginatedEnvelope(menuItemResponseSchema) } },
          },
        },
      },
      post: {
        tags: ['Menu'],
        summary: 'Create a menu item (admin only)',
        security: [{ bearerAuth: [] }],
        requestBody: { content: { 'application/json': { schema: createMenuItemSchema } } },
        responses: {
          '201': {
            description: 'Menu item created',
            content: { 'application/json': { schema: successEnvelope(menuItemResponseSchema) } },
          },
          ...errorResponses,
        },
      },
    },
    '/menu/{id}': {
      get: {
        tags: ['Menu'],
        summary: 'Get a single menu item',
        requestParams: { path: menuIdParamSchema },
        responses: {
          '200': {
            description: 'Menu item',
            content: { 'application/json': { schema: successEnvelope(menuItemResponseSchema) } },
          },
          ...errorResponses,
        },
      },
      put: {
        tags: ['Menu'],
        summary: 'Update a menu item (admin only)',
        security: [{ bearerAuth: [] }],
        requestParams: { path: menuIdParamSchema },
        requestBody: { content: { 'application/json': { schema: updateMenuItemSchema } } },
        responses: {
          '200': {
            description: 'Menu item updated',
            content: { 'application/json': { schema: successEnvelope(menuItemResponseSchema) } },
          },
          ...errorResponses,
        },
      },
      delete: {
        tags: ['Menu'],
        summary: 'Delete a menu item (admin only)',
        security: [{ bearerAuth: [] }],
        requestParams: { path: menuIdParamSchema },
        responses: {
          '200': {
            description: 'Menu item deleted',
            content: { 'application/json': { schema: successEnvelope(z.null()) } },
          },
          ...errorResponses,
        },
      },
    },

    '/orders': {
      post: {
        tags: ['Orders'],
        summary: 'Place an order (guest or authenticated)',
        description:
          'If a valid Bearer token is supplied, the order is attached to that user; ' +
          'otherwise the order is placed as a guest. Prices are computed server-side ' +
          'from the current menu — client-submitted prices, if any, are ignored.',
        security: [{ bearerAuth: [] }, {}],
        requestBody: { content: { 'application/json': { schema: createOrderSchema } } },
        responses: {
          '201': {
            description: 'Order placed',
            content: { 'application/json': { schema: successEnvelope(orderResponseSchema) } },
          },
          ...errorResponses,
        },
      },
      get: {
        tags: ['Orders'],
        summary: "List orders (the caller's own, or all orders for an admin)",
        security: [{ bearerAuth: [] }],
        requestParams: { query: orderQuerySchema },
        responses: {
          '200': {
            description: 'Orders',
            content: { 'application/json': { schema: paginatedEnvelope(orderResponseSchema) } },
          },
          ...errorResponses,
        },
      },
    },
    '/orders/{id}': {
      get: {
        tags: ['Orders'],
        summary: 'Track an order by id',
        description:
          'Public — knowing the (effectively unguessable) order id is treated as ' +
          'sufficient to view it, the same way most delivery tracking links work.',
        requestParams: { path: orderIdParamSchema },
        responses: {
          '200': {
            description: 'Order',
            content: { 'application/json': { schema: successEnvelope(orderResponseSchema) } },
          },
          ...errorResponses,
        },
      },
      delete: {
        tags: ['Orders'],
        summary: 'Delete an order (admin only)',
        security: [{ bearerAuth: [] }],
        requestParams: { path: orderIdParamSchema },
        responses: {
          '200': {
            description: 'Order deleted',
            content: { 'application/json': { schema: successEnvelope(z.null()) } },
          },
          ...errorResponses,
        },
      },
    },
    '/orders/{id}/status': {
      patch: {
        tags: ['Orders'],
        summary: 'Update an order status (admin only)',
        description: 'Status may only move forward through the delivery sequence.',
        security: [{ bearerAuth: [] }],
        requestParams: { path: orderIdParamSchema },
        requestBody: { content: { 'application/json': { schema: updateOrderStatusSchema } } },
        responses: {
          '200': {
            description: 'Order status updated',
            content: { 'application/json': { schema: successEnvelope(orderResponseSchema) } },
          },
          ...errorResponses,
        },
      },
    },
  },
})
