const express = require('express');
const cors = require('cors');
// const morgan = require('morgan');
// ================= CREATE APP (MUST BE FIRST) =================
const app = express();

app.use(cors());
app.use(express.json());



require('dotenv').config();
const swaggerUi = require('swagger-ui-express');
// const swaggerDocument = require('./swagger.json');
const swaggerSpec = require('./config/swagger');

const loginRoutes = require('./routes/login');
const registerRoutes = require('./routes/register');
const db = require('./config/db');
const profileRoutes = require('./routes/profile');
const productRoutes = require('./routes/products/productRoutes');
const { format } = require('mysql2');

//====upload routes and middleware (if needed)====
app.use('/uploads', express.static('uploads'));

//======category routes======
// const categoryController = require('./controllers/category_controller');
const categoryRoutes = require('./routes/category/category_routes');
//===================================

console.log("App starting...");
// console.log("PRODUCT ROUTES LOADED:", productRoutes);


// ================= CHECK DB =================
db.connect((err) => {
    if (err) {
        console.log(" MySQL Connection Error:", err);
    } else {
        console.log(" MySQL Connected");
    }
});


// ================= ROOT =================
app.get('/', (req, res) => {
    res.send("API is running successfully!");
});

// ================= ROUTES =================

app.use('/api/login', loginRoutes);
app.use('/api/register', registerRoutes);
app.use('/api', profileRoutes);
app.use('/api/products', productRoutes);
// app.use('/api', categoryRoutes);
app.use('/api/categories', categoryRoutes);





// // ================= SWAGGER SETUP =================
// const swaggerJsdoc = require('swagger-jsdoc');
// app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
//     customCss: '.swagger-ui .topbar { display: none }',
//     customSiteTitle: 'Categories API Docs',
// }));

// ================= SWAGGER UI =================

const swaggerDocument = {
    openapi: "3.0.0",

    info: {
        title: "Auth API",
        version: "1.0.0",
        description: `
Login & Register API with MySQL

ROLE SYSTEM:
- USER: can view products
- ADMIN: can create, update, delete products
`
    },
    servers: [{
        url: "http://localhost:3000",
        description: "Local server"
    }],

    tags: [{
            name: "Auth",
            description: "User Authentication (Login & Register)"
        },
        {
            name: "Products",
            description: "Product API (User can view, Admin can manage)"
        }
    ],

    paths: {

        //=========user login==========

        "/api/profile": {
            get: {
                tags: ["Auth"],
                summary: "Get profile (Protected)",
                security: [{
                    bearerAuth: []
                }],
                responses: {
                    200: {
                        description: "Profile data"
                    },
                    401: {
                        description: "Unauthorized"
                    }
                }
            }
        },

        "/api/register": {
            post: {
                tags: ["Auth"],
                summary: "Register new user",

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/RegisterInput"
                            }
                        }
                    }
                },

                responses: {
                    200: {
                        description: "Register success",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        status: { type: "string", example: "SUCCESS" },
                                        message: { type: "string", example: "User registered successfully" },
                                        user: {
                                            $ref: "#/components/schemas/User"
                                        }
                                    }
                                }
                            }
                        }
                    },

                    400: {
                        description: "User already exists",
                        content: {
                            "application/json": {
                                example: {
                                    status: "ERROR",
                                    message: "Username already exists"
                                }
                            }
                        }
                    }
                }
            }
        },

        "/api/login": {
            post: {
                tags: ["Auth"],
                summary: "Login user",

                requestBody: {
                    required: true,
                    content: {
                        "application/json": {
                            schema: {
                                $ref: "#/components/schemas/LoginInput"
                            }
                        }
                    }
                },

                responses: {
                    200: {
                        description: "Login success",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        status: { type: "string", example: "SUCCESS" },
                                        user: {
                                            $ref: "#/components/schemas/User"
                                        },
                                        token: {
                                            type: "string",
                                            description: "JWT access token (use in Authorization header)",
                                            example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                                        }
                                    }
                                }
                            }
                        }
                    },

                    401: {
                        description: "Invalid credentials",
                        content: {
                            "application/json": {
                                example: {
                                    status: "ERROR",
                                    message: "Invalid username or password"
                                }
                            }
                        }
                    }
                }
            }
        },


        //=========get all products==========
        "/api/products": {

            get: {
                tags: ["Products"],
                summary: "Get all products (Public/User/Admin)",
                responses: {
                    200: {
                        description: "List of products",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        status: { type: "string", example: "SUCCESS" },
                                        data: {
                                            type: "array",
                                            items: {
                                                $ref: "#/components/schemas/Product"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },

            post: {
                tags: ["Products"],
                summary: "Create new product (Admin only)",
                security: [{
                    bearerAuth: []
                }],

                requestBody: {
                    required: true,
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                properties: {
                                    name: { type: "string" },
                                    price: { type: "number" },
                                    stock: { type: "integer" },
                                    image: {
                                        type: "string",
                                        format: "binary"
                                    }
                                }
                            }
                        }
                    }
                },

                responses: {
                    200: {
                        description: "Product created",
                        content: {
                            "application/json": {
                                example: {
                                    status: "SUCCESS",
                                    message: "Product created",
                                    id: 1
                                }
                            }
                        }
                    },

                    403: {

                        description: "Forbidden (Admin only)"
                    }
                }
            },
        },

        //=====single product, update, delete paths can be added here======
        "/api/products/{id}": {

            get: {
                tags: ["Products"],
                summary: "Get product by ID",

                parameters: [{
                    name: "id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 1
                    }
                }],

                responses: {
                    200: {
                        description: "Single product",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        status: { type: "string", example: "SUCCESS" },
                                        data: {
                                            $ref: "#/components/schemas/Product"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },

            put: {
                tags: ["Products"],
                summary: "Update product",
                security: [{
                    bearerAuth: []
                }],

                parameters: [{
                    name: "id",
                    in: "path",
                    required: true,
                    schema: { type: "integer" }
                }],



                requestBody: {

                    required: true,

                    content: {

                        "multipart/form-data": {

                            schema: {

                                type: "object",

                                properties: {

                                    name: { type: "string" },

                                    price: { type: "0.0" },

                                    stock: { type: "0" },

                                    image: {

                                        type: "string",

                                        format: "binary"

                                    }

                                }

                            }

                        }

                    }

                },

                responses: {
                    200: {
                        description: "Updated successfully",
                        example: {
                            status: "SUCCESS",
                            message: "Product updated"
                        }
                    }
                }
            },

            delete: {
                tags: ["Products"],
                summary: "Delete product",
                security: [{
                    bearerAuth: []
                }],

                parameters: [{
                    name: "id",
                    in: "path",
                    required: true,
                    schema: { type: "integer" }
                }],

                responses: {
                    200: {
                        description: "Deleted successfully",
                        example: {
                            status: "SUCCESS",
                            message: "Product deleted"
                        }
                    }
                }
            }
        },


        // //=====Category paths can be added here======
        // "/api/categories": {

        //     get: {
        //         tags: ["Categories"],
        //         summary: "Get all categories",
        //         responses: {
        //             200: {
        //                 description: "Success",
        //                 content: {
        //                     "application/json": {
        //                         schema: {
        //                             type: "array",
        //                             items: {
        //                                 type: "object",
        //                                 properties: {
        //                                     id: { type: "integer" },
        //                                     name: { type: "string" }
        //                                 }
        //                             }
        //                         }
        //                     }
        //                 }
        //             }
        //         }
        //     },

        //     post: {
        //         tags: ["Categories"],
        //         summary: "Create category (Admin only)",
        //         security: [{ bearerAuth: [] }],
        //         requestBody: {
        //             required: true,
        //             content: {
        //                 "application/json": {
        //                     schema: {
        //                         type: "object",
        //                         properties: {
        //                             name: { type: "string", example: "String" }
        //                         }
        //                     }
        //                 }
        //             }
        //         },
        //         responses: {
        //             200: {
        //                 description: "Created"
        //             }
        //         }
        //     }
        // },


        // //======Category update and delete by ID paths can be added here======
        // "/api/categories/{id}": {

        //     //======get category by ID (public)======
        //     get: {
        //         tags: ["Categories"],
        //         summary: "Get category by ID",
        //         security: [
        //             { bearerAuth: [] }
        //         ],

        //         parameters: [{
        //             name: "id",
        //             in: "path",
        //             required: true,
        //             schema: {
        //                 type: "integer",
        //                 example: 1
        //             }
        //         }],

        //         responses: {
        //             200: {
        //                 description: "Category found",
        //                 content: {
        //                     "application/json": {
        //                         schema: {
        //                             type: "object",
        //                             properties: {
        //                                 status: {
        //                                     type: "string",
        //                                     example: "SUCCESS"
        //                                 },
        //                                 data: {
        //                                     type: "object",
        //                                     properties: {
        //                                         id: { type: "integer", example: 1 },
        //                                         name: { type: "string", example: "string" }
        //                                     }
        //                                 }
        //                             }
        //                         }
        //                     }
        //                 }
        //             },

        //             404: {
        //                 description: "Category not found"
        //             }
        //         }
        //     },



        //     // ================= PUT (UPDATE CATEGORY)
        //     put: {
        //         tags: ["Categories"],
        //         summary: "Update category (Admin only)",
        //         security: [
        //             { bearerAuth: [] }
        //         ],

        //         parameters: [{
        //             name: "id",
        //             in: "path",
        //             required: true,
        //             schema: {
        //                 type: "integer",
        //                 example: 1
        //             }
        //         }],

        //         requestBody: {
        //             required: true,
        //             content: {
        //                 "application/json": {
        //                     schema: {
        //                         type: "object",
        //                         properties: {
        //                             name: {
        //                                 type: "string",
        //                                 example: "string"
        //                             }
        //                         }
        //                     }
        //                 }
        //             }
        //         },

        //         responses: {
        //             200: {
        //                 description: "Category updated successfully",
        //                 content: {
        //                     "application/json": {
        //                         example: {
        //                             status: "SUCCESS",
        //                             message: "Category updated"
        //                         }
        //                     }
        //                 }
        //             },
        //             403: {
        //                 description: "Forbidden (Admin only)"
        //             }
        //         }
        //     },

        //     // ================= DELETE CATEGORY
        //     delete: {
        //         tags: ["Categories"],
        //         summary: "Delete category (Admin only)",
        //         security: [
        //             { bearerAuth: [] }
        //         ],

        //         parameters: [{
        //             name: "id",
        //             in: "path",
        //             required: true,
        //             schema: {
        //                 type: "integer",
        //                 example: 1
        //             }
        //         }],

        //         responses: {
        //             200: {
        //                 description: "Category deleted successfully",
        //                 content: {
        //                     "application/json": {
        //                         example: {
        //                             status: "SUCCESS",
        //                             message: "Category deleted"
        //                         }
        //                     }
        //                 }
        //             },
        //             403: {
        //                 description: "Forbidden (Admin only)"
        //             },
        //             404: {
        //                 description: "Category not found"
        //             }
        //         }
        //     }
        // },


        //new category endpoints can be added here
        //========category search endpoint can be added here========

        //=========get all categories==========
        "/api/categories": {

            get: {
                tags: ["Categories"],
                summary: "Get all categories (Public/User/Admin)",

                responses: {
                    200: {
                        description: "List of categories",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        status: { type: "string", example: "SUCCESS" },
                                        data: {
                                            type: "array",
                                            items: {
                                                $ref: "#/components/schemas/Category"
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },

            post: {
                tags: ["Categories"],
                summary: "Create new category (Admin only)",

                security: [{
                    bearerAuth: []
                }],

                requestBody: {
                    required: true,
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                required: ["name"],
                                properties: {
                                    name: {
                                        type: "string",
                                        example: "Drinks"
                                    },
                                    description: {
                                        type: "string",
                                        example: "For beverages"
                                    },
                                    image: {
                                        type: "string",
                                        format: "binary"
                                    }
                                }
                            }
                        }
                    }
                },

                responses: {
                    201: {
                        description: "Category created successfully",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        success: { type: "boolean", example: true },
                                        message: { type: "string", example: "Category created" },
                                        data: {
                                            type: "object",
                                            properties: {
                                                id: { type: "integer", example: 1 },
                                                name: { type: "string", example: "Drinks" },
                                                description: { type: "string", example: "For beverages" },
                                                image: { type: "string", example: "file.png" }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    },

                    400: {
                        description: "Validation error"
                    },

                    403: {
                        description: "Forbidden (Admin only)"
                    },

                    500: {
                        description: "Server error"
                    }
                }
            }
        },

        //=====single category, update, delete=====
        "/api/categories/{id}": {

            get: {
                tags: ["Categories"],
                summary: "Get category by ID",

                parameters: [{
                    name: "id",
                    in: "path",
                    required: true,
                    schema: {
                        type: "integer",
                        example: 1
                    }
                }],

                responses: {
                    200: {
                        description: "Single category",
                        content: {
                            "application/json": {
                                schema: {
                                    type: "object",
                                    properties: {
                                        status: { type: "string", example: "SUCCESS" },
                                        data: {
                                            $ref: "#/components/schemas/Category"
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },

            put: {
                tags: ["Categories"],
                summary: "Update category",
                security: [{
                    bearerAuth: []
                }],

                parameters: [{
                    name: "id",
                    in: "path",
                    required: true,
                    schema: { type: "integer" }
                }],

                requestBody: {
                    required: true,
                    content: {
                        "multipart/form-data": {
                            schema: {
                                type: "object",
                                properties: {
                                    name: { type: "string" },
                                    description: { type: "string" },
                                    image: {
                                        type: "string",
                                        format: "binary"
                                    }
                                }
                            }
                        }
                    }
                },

                responses: {
                    200: {
                        description: "Updated successfully",
                        content: {
                            "application/json": {
                                example: {
                                    status: "SUCCESS",
                                    message: "Category updated"
                                }
                            }
                        }
                    }
                }
            },

            delete: {
                tags: ["Categories"],
                summary: "Delete category",
                security: [{
                    bearerAuth: []
                }],

                parameters: [{
                    name: "id",
                    in: "path",
                    required: true,
                    schema: { type: "integer" }
                }],

                responses: {
                    200: {
                        description: "Deleted successfully",
                        content: {
                            "application/json": {
                                example: {
                                    status: "SUCCESS",
                                    message: "Category deleted"
                                }
                            }
                        }
                    }
                }
            }
        },

    },
    components: {
        securitySchemes: {
            bearerAuth: {
                type: "http",
                scheme: "bearer",
                bearerFormat: "JWT"
            }
        },

        schemas: {


            User: {
                type: "object",
                properties: {
                    id: { type: "integer", example: 1 },
                    username: { type: "string", example: "string" },
                    email: { type: "string", example: "string@gmail.com" },
                    full_name: { type: "string", example: "string" },
                    phone: { type: "string", example: "string" },
                    address: { type: "string", example: "string" },

                    role: {
                        type: "string",
                        enum: ["user", "admin"],
                        example: "user"
                    },

                    status: {
                        type: "string",
                        enum: ["active", "inactive", "banned"],
                        example: "active"
                    },

                    avatar_url: {
                        type: "string",
                        example: "https://example.com/avatar.jpg"
                    },

                    created_at: {
                        type: "string",
                        example: "string"
                    },

                    updated_at: {
                        type: "string",
                        example: "string"
                    }
                }
            },

            RegisterInput: {
                type: "object",
                required: ["username", "password", "email", "full_name"],
                properties: {
                    username: {
                        type: "string",
                        minLength: 3,
                        maxLength: 20,
                        example: "string"
                    },

                    password: {
                        type: "string",
                        minLength: 6,
                        example: "string"
                    },

                    email: {
                        type: "string",
                        format: "email",
                        example: "string"
                    },

                    full_name: {
                        type: "string",
                        example: "string"
                    },

                    phone: {
                        type: "string",
                        example: "string"
                    },

                    address: {
                        type: "string",
                        example: "string"
                    }
                }
            },

            LoginInput: {
                type: "object",
                required: ["username", "password"],
                properties: {
                    username: {
                        type: "string",
                        example: "string"
                    },
                    password: {
                        type: "string",
                        example: "string"
                    }
                }
            },

            //==========product schemas can be added here

            Product: {

                type: "object",

                properties: {

                    id: {

                        type: "integer",

                        example: 1

                    },

                    name: {

                        type: "string",

                        example: "string"

                    },

                    price: {

                        type: "number",

                        example: 999

                    },

                    stock: {

                        type: "integer",

                        example: 10

                    },

                    image: {

                        type: "string",
                        // format: binary,
                        example: "https://example.com/image.jpg"

                    }

                }

            },

            ProductInput: {

                type: "object",

                required: ["name", "price", "stock"],

                properties: {

                    name: {

                        type: "string",

                        example: "string"

                    },

                    price: {

                        type: "number",

                        example: 9.99

                    },

                    stock: {

                        type: "integer",

                        example: 10

                    },

                    image: {

                        type: "string",
                        format: "binary",
                    }

                }

            },

            //=====category schemas can be added here======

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


            AuthResponse: {
                type: "object",
                properties: {
                    status: {
                        type: "string",
                        example: "SUCCESS"
                    },
                    message: {
                        type: "string",
                        example: "Login successful"
                    },
                    token: {
                        type: "string",
                        example: "jwt_token_here"
                    },
                    user: {
                        $ref: "#/components/schemas/User"
                    }
                }
            },

            ErrorResponse: {
                type: "object",
                properties: {
                    status: {
                        type: "string",
                        example: "ERROR"
                    },
                    message: {
                        type: "string",
                        example: "Something went wrong"
                    }
                }
            }
        }
    }
}

app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument, {
        explorer: true,
        customSiteTitle: "Auth API Docs",

        customCss: `
      .swagger-ui .topbar { display: none }
      .swagger-ui .info { margin: 20px }
      .swagger-ui .btn.execute {
        background-color: #36b6f1;
        color: white;
      }
    `,

        swaggerOptions: {
            docExpansion: "none",
            persistAuthorization: true
        }
    })

);


// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ success: false, message: 'Internal server error' });
});

// ================= START SERVER =================


app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
    console.log("Swagger UI: http://localhost:3000/api-docs");
});