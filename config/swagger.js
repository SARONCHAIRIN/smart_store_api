const swaggerJsdoc = require('swagger-jsdoc');

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Categories API',
            version: '1.0.0',
            description: 'RESTful API for managing categories',
        },
        servers: [{
            url: `http://localhost:${process.env.PORT || 3000}`,
            description: 'Development server',
        }, ],
        components: {
            schemas: {

                Category: {
                    type: 'object',
                    properties: {
                        id: { type: 'integer', example: 1 },
                        name: { type: 'string', example: 'Electronics' },
                        description: { type: 'string', example: 'Electronic devices and accessories' },
                        image: { type: 'string', example: 'https://example.com/image.jpg' },
                    },
                },
                CategoryInput: {
                    type: 'object',
                    required: ['name'],
                    properties: {
                        name: { type: 'string', example: 'Electronics' },
                        description: { type: 'string', example: 'Electronic devices and accessories' },
                        image: { type: 'string', example: 'https://example.com/image.jpg' },
                    },
                },
                Error: {
                    type: 'object',
                    properties: {
                        success: { type: 'boolean', example: false },
                        message: { type: 'string', example: 'Error message' },
                    },
                },
            },
        },
    },
    apis: ['./src/routes/*.js'],
};

module.exports = swaggerJsdoc(options);