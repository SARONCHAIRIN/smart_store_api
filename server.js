const express = require('express');
const cors = require('cors');

// ================= CREATE APP (MUST BE FIRST) =================
const app = express();

app.use(cors());
app.use(express.json());



require('dotenv').config();
const swaggerUi = require('swagger-ui-express');
const loginRoutes = require('./routes/login');
const registerRoutes = require('./routes/register');
const db = require('./config/db');
const profileRoutes = require('./routes/profile');
const productRoutes = require('./routes/products/productRoutes');
const { format } = require('mysql2');

//====upload routes and middleware (if needed)====
app.use('/uploads', express.static('uploads'));

console.log("App starting...");
console.log("PRODUCT ROUTES LOADED:", productRoutes);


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

                // requestBody: {
                //     required: true,
                //     content: {
                //         "application/json": {
                //             schema: {
                //                 $ref: "#/components/schemas/ProductInput"
                //             }
                //         }
                //     }
                // },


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

        //single product, update, delete paths can be added here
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

                // requestBody: {
                //     required: true,
                //     content: {
                //         "application/json": {
                //             schema: {
                //                 $ref: "#/components/schemas/ProductInput"
                //             }
                //         }
                //     }
                // },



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
        }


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




// ================= START SERVER =================


app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
    console.log("Swagger UI: http://localhost:3000/api-docs");
});