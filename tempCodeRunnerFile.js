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