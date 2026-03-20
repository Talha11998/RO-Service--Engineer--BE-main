const Customer = require("../../models/customerModel");
const { login } = require("../../validations/customerValidation")
const uploadToCloudinary = require("../../utils/cloudinary");

const { generateToken } = require("../../middlewares/authMiddleware");


const Service = require("../../models/serviceModel")
const Product = require("../../models/productModel")
const Order = require("../../models/orderModel")

// Create Customer
exports.createCustomer = async (req, res) => {
    try {
        const customerData = { ...req.body };


        if (req.file) {
            const upload = await uploadToCloudinary(req.file.path, req.file.originalname);
            const picture = upload?.secure_url || upload?.url;
            customerData.profileImage = picture
        }

        const customer = new Customer(customerData);
        await customer.save();

        res.status(201).json({
            success: true,
            message: "Customer created successfully",
            data: customer,
        });
    } catch (error) {


        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({
                success: false,
                message: `${field} already exists`,
            });
        }

        res.status(500).json({
            success: false,
            message: "Error creating customer",
            error: error.message,
        });
    }
};

// Get All Customers with Filters

// Get Single Customer

exports.getCustomer = async (req, res) => {
    try {
        const customer = await Customer.findById(req.user.id).populate(
            "AMCServices",
            "name description price"
        );

        if (!customer) {
            return res.status(404).json({
                success: false,
                message: "Customer not found",
            });
        }

        res.status(200).json({
            success: true,
            data: customer,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching customer",
            error: error.message,
        });
    }
};

// Update Customer
exports.updateCustomer = async (req, res) => {
    try {
        const customer = await Customer.findById(req.user.id);

        if (!customer) {
            // if (req.file) deleteImage(req.file.path);
            return res.status(404).json({
                success: false,
                message: "Customer not found",
            });
        }

        // Handle profile image update
        if (req.file) {
            if (req.file) {
                const upload = await uploadToCloudinary(req.file.path, req.file.originalname);
                const picture = upload?.secure_url || upload?.url;
                customer.profileImage = picture
            }

        }

        Object.assign(customer, req.body);
        await customer.save();

        res.status(200).json({
            success: true,
            message: "Customer updated successfully",
            data: customer,
        });
    } catch (error) {
        // if (req.file) deleteImage(req.file.path);

        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json({
                success: false,
                message: `${field} already exists`,
            });
        }

        res.status(500).json({
            success: false,
            message: "Error updating customer",
            error: error.message,
        });
    }
};

// Delete Customer






exports.getAllServices = async (req, res) => {
    try {
        const {
            category,
            minPrice,
            maxPrice,
            search,
            page = 1,
            limit = 10,
            sort,   // low-high | high-low | latest | popular
        } = req.query;

        const query = {};

        // Filter by category
        if (category) query.category = category;

        // Price filter (convert string -> number)
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Search filter (name + description)
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        // ---------------------------------------
        // 🔥 Sorting
        // ---------------------------------------
        let sortQuery = {};

        switch (sort) {
            case "low-high":
                sortQuery = { price: 1 };
                break;

            case "high-low":
                sortQuery = { price: -1 };
                break;

            case "latest":
                sortQuery = { createdAt: -1 };
                break;

            case "popular":
                sortQuery = { createdAt: -1 };  // You can modify when popularity logic is added
                break;

            default:
                sortQuery = { createdAt: -1 }; // default: latest
        }

        const skip = (page - 1) * limit;

        // Query + Pagination
        const [services, total] = await Promise.all([
            Service.find(query)
                .sort(sortQuery)
                .skip(skip)
                .limit(Number(limit)),

            Service.countDocuments(query),
        ]);

        res.status(200).json({
            success: true,
            data: services,
            pagination: {
                total,
                page: Number(page),
                pages: Math.ceil(total / limit),
                limit: Number(limit),
            },
        });

    } catch (error) {
        console.error("Error fetching services:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching services",
            error: error.message,
        });
    }
};


exports.getProducts = async (req, res) => {
    try {
        const {
            category,
            brand,
            minPrice,
            maxPrice,
            isFeatured,
            search,
            page = 1,
            limit = 10,
            sort, // 👈 NEW: sort=low-high | high-low | latest | popular
        } = req.query;

        const query = {};

        // Show only approved or active products
        query.status = { $in: ["approved", "active"] };

        if (category) query.category = category;
        if (brand) query.brand = brand;
        if (isFeatured !== undefined) query.isFeatured = isFeatured === "true";

        // Price range filter
        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        // Text search
        if (search) query.$text = { $search: search };

        // ------------------------------------------------------------------
        // 🔥 SORTING LOGIC
        // ------------------------------------------------------------------
        let sortQuery = {};

        switch (sort) {
            case "low-high":
                sortQuery = { price: 1 };
                break;

            case "high-low":
                sortQuery = { price: -1 };
                break;

            case "latest":
                sortQuery = { createdAt: -1 };
                break;

            case "popular":
                sortQuery = { rating: -1, reviews: -1 }; // 👈 Most rated + most reviewed
                break;

            default:
                sortQuery = { createdAt: -1 }; // default = latest
                break;
        }

        const skip = (page - 1) * limit;

        const [products, total] = await Promise.all([
            Product.find(query)
                .sort(sortQuery)
                .skip(skip)
                .limit(Number(limit))
                .populate("addedBy", "name email companyName"),

            Product.countDocuments(query),
        ]);

        res.status(200).json({
            success: true,
            data: products,
            pagination: {
                total,
                page: Number(page),
                pages: Math.ceil(total / limit),
                limit: Number(limit),
            },
        });
    } catch (error) {
        console.error("Error fetching products:", error);
        res.status(500).json({
            success: false,
            message: "Error fetching products",
            error: error.message,
        });
    }
};


exports.getMostSellingProducts = async (req, res) => {
  try {
    
    // Aggregation pipeline for most-selling products
    const mostSelling = await Order.aggregate([
      { $unwind: "$items" }, // Flatten items array
      {
        $group: {
          _id: "$items.productId",
          totalSold: { $sum: "$items.quantity" },
        },
      },
      {
        $lookup: {
          from: "products",
          localField: "_id",
          foreignField: "_id",
          as: "product",
        },
      },
      { $unwind: "$product" },
      { $sort: { totalSold: -1 } },   // highest sold first
      { $limit: 10 },                 // return top 10
      {
        $project: {
          _id: 0,
          productId: "$product._id",
          name: "$product.name",
          brand: "$product.brand",
          category: "$product.category",
          price: "$product.price",
          images: "$product.images",
          totalSold: 1,
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: mostSelling,
    });

  } catch (error) {
    console.error("Most selling product error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch most selling products",
      error: error.message
    });
  }
};

exports.getProductsGroupedByCategory = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10,  // Number of categories per page
      productsPerCategory = 10  // Number of products to show per category
    } = req.query;

    const status = ["approved", "active"]; // Multiple status filter
    // const skip = (page - 1) * limit;

    // First, get total count of categories
    const totalCategories = await Product.aggregate([
      { $match: { status: { $in: status } } },
      { $group: { _id: "$category" } },
      { $count: "total" }
    ]);

    const totalCount = totalCategories.length > 0 ? totalCategories[0].total : 0;

    // Aggregate products by category with pagination
    const groupedProducts = await Product.aggregate([
      // Filter by status
      { $match: { status: { $in: status } } },
      
      // Sort by category and creation date
      { $sort: { category: 1, createdAt: -1 } },
      
      // Group by category
      {
        $group: {
          _id: "$category",
          allProducts: {
            $push: {
              _id: "$_id",
              name: "$name",
              brand: "$brand",
              price: "$price",
              discountPercent: "$discountPercent",
              images: "$images",
              stock: "$stock",
              rating: "$rating",
              reviews: "$reviews",
              color: "$color",
              material: "$material",
              warrantyPeriod: "$warrantyPeriod",
              slug: "$slug",
              isFeatured: "$isFeatured",
              status: "$status",
              description: "$description",
              createdAt: "$createdAt",
            },
          },
          totalProducts: { $sum: 1 },
          averagePrice: { $avg: "$price" },
          totalStock: { $sum: "$stock" },
        },
      },
      
      // Sort categories alphabetically
      { $sort: { _id: 1 } },
      
      // Paginate categories
    //   { $skip: skip },
    //   { $limit: Number(limit) },
      
      // Limit products per category and format output
      {
        $project: {
          _id: 0,
          category: "$_id",
          products: { $slice: ["$allProducts", Number(productsPerCategory)] },
          totalProducts: 1,
          averagePrice: { $round: ["$averagePrice", 2] },
          totalStock: 1,
          hasMore: { 
            $gt: [{ $size: "$allProducts" }, Number(productsPerCategory)] 
          }
        },
      },
    ]);

    // Calculate discounted prices for each product
    const formattedData = groupedProducts.map(category => ({
      ...category,
      products: category.products.map(product => ({
        ...product,
        discountedPrice: product.discountPercent > 0 
          ? Math.round(product.price - (product.price * product.discountPercent) / 100)
          : product.price,
        stockStatus: product.stock === 0 
          ? "Out of Stock" 
          : product.stock < 10 
          ? "Low Stock" 
          : "In Stock"
      }))
    }));

    res.status(200).json({
      success: true,
      data: formattedData,
      pagination: {
        currentPage: Number(page),
        categoriesPerPage: Number(limit),
        productsPerCategory: Number(productsPerCategory),
        totalCategories: totalCount,
        totalPages: Math.ceil(totalCount / limit),
        hasNextPage: page * limit < totalCount,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error("Error fetching grouped products:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching products grouped by category",
      error: error.message,
    });
  }
};
exports.getServicesByCategoryPaginated = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;

        const categories = [
            "Service",
            "AMC",
            "Repairing",
            "Installation",
            "Uninstallation",
            "System-checkup",
            "Water-quality-testing",
            "RO-InternalParts-repairing"
        ];

        const groupedResults = [];

        for (let category of categories) {
            const total = await Service.countDocuments({ category });

            const services = await Service.find({ category })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean();

            groupedResults.push({
                category,
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
                services,
            });
        }

        res.status(200).json({
            success: true,
            data: groupedResults,
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching grouped services with pagination",
            error: error.message,
        });
    }
};

exports.getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate({
                path: "addedBy",
                select: "name email phone companyName address", // customize fields
            });

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found",
            });
        }

        res.status(200).json({
            success: true,
            data: product,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Error fetching product",
            error: error.message,
        });
    }
};
exports.getServiceById = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: 'Service not found'
            });
        }

        res.status(200).json({
            success: true,
            data: service
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Error fetching service',
            error: error.message
        });
    }
};

exports.deleteAccount = async (req, res) => {
    try {
      const customerId = req.user.id;
  
      const customer = await Customer.findById(customerId);
      if (!customer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
      }
  
      // 🔒 Soft delete
      customer.isDeleted = true;
      customer.status = "inactive";
      customer.deletedAt = new Date();
  
      // Optional cleanup
      customer.otp = null;
      customer.otpExpires = null;
      customer.carts = [];
  
      await customer.save();
  
      res.status(200).json({
        success: true,
        message: "Account deleted successfully",
      });
    } catch (error) {
      console.error("Delete Account Error:", error);
      res.status(500).json({
        success: false,
        message: "Server error",
      });
    }
  };
  


