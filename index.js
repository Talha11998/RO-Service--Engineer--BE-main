const dotenv = require("dotenv")
dotenv.config()
const express = require("express");
const cors = require("cors");

const connectDB = require("./database/db");
const http = require("http")
const app = express();


app.use(cors({ origin: "*", optionsSuccessStatus: 200 }));
app.use(express.json());



const port = process.env.PORT || 4000;
connectDB();
app.use(express.urlencoded({ extended: true }));

const chatSocket = require("./utils/socketHandler");
const { Server } = require("socket.io")
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

chatSocket(io);


console.log(process.env.MONGODB_URI);

app.get("/", (req, res) => {
  res.send("Welcome to Service Engineer Application");
});


const engineerRoutes =  require("./routes/engineers/serviceEngineerRoutes")
const adminServicesRoutes =  require("./routes/admins/serviceRoutes")
const productRoutes =  require("./routes/productRoutes")
const customerRoutes =  require("./routes/customers/customerRoutes")
const adminLeadManagementRoutes =  require("./routes/admins/leadManagementRoutes")
const engineerLeadManagementRoutes =  require("./routes/engineers/leadManagementRoutes")
const engineerInventoryRequestRoutes =  require("./routes/engineers/inventoryRequestRoutes")
const vendorRoutes =  require("./routes/vendors/vendorRoutes")
const notificationRoutes =  require("./routes/notificationRoutes")
const leadResponseRoutes =  require("./routes/leadResponseRoutes")
const adminRoutes =  require("./routes/admins/adminRoutes")
const adminManufacturerRoutes =  require("./routes/admins/manufacturerRoutes")
const adminVendorRoutes =  require("./routes/admins/adminvendorRoutes")
const adminEngineerRoutes =  require("./routes/admins/engineerRoutes")
const adminProductRoutes = require("./routes/admins/productRoutes")


const engineerNotificationRoutes =  require("./routes/engineers/notificationRoutes")
const engineerProductRoutes =  require("./routes/engineers/productRoutes")
const customerOrderRoutes =  require("./routes/customers/ordersRoutes")
const adminOrderRoutes =  require("./routes/admins/orderRoutes")
const adminPopularCities =  require("./routes/admins/popularCityRoutes")
const adminCustomerRoutes =  require("./routes/admins/customerRoutes")

const vendorDashboard =require("./routes/vendors/deshboardRoutes");
const vendorProductRoutes =  require("./routes/vendors/productRoutes")
const vendorLeadRoutes =  require("./routes/vendors/leadManagementRoutes")
const vendorEngineerRoutes = require("./routes/vendors/engineerRoutes")
const vendorInventoryRoutes = require("./routes/vendors/inventoryRoutes")
const vendorOrderRoutes = require("./routes/vendors/orderRoutes")
const vendorReportAnalysisRoutes=require("./routes/vendors/reportAnalysisRoutes");


const manufacturerAuthRoutes =  require("./routes/manufacturer/manufacturerAuthRoutes")
const manufacturerProductRoutes =  require("./routes/manufacturer/productRoutes")
const manufacturerInventoryRoutes =  require("./routes/manufacturer/inventoryRoutes")
const manufacturerOrdersRoutes =  require("./routes/manufacturer/ordersRoutes")



const customerAuthRoutes =  require("./routes/customers/customerAuthRoutes")
const customerProductReviewRoutes =  require("./routes/customers/productReviewRoutes")
const customerServicesReviewRoutes =  require("./routes/customers/servicesReviewRoutes")
const customerWishlistRoutes = require("./routes/customers/wishlistRoutes");
const popularCityRoute=require("./routes/customers/cityRoute")
const customerAddressRoutes = require("./routes/customers/addressRoutes");
const customerHomePageRoutes=require("./routes/customers/homeRotes")
const customerBlogRouters = require("./routes/customers/blog");

const chatRoutes=require("./routes/chatRoutes");




app.use("/api/product", productRoutes)

//chat route
 app.use("/api/chat", chatRoutes);

// vendosr api
app.use("/api/vendor/dashboard",vendorDashboard);
app.use("/api/vendor", vendorRoutes)
app.use("/api/vendor/product", vendorProductRoutes)
app.use("/api/vendor/lead", vendorLeadRoutes)
app.use("/api/vendor/engineer", vendorEngineerRoutes)
app.use("/api/vendor/inventory", vendorInventoryRoutes)
app.use("/api/vendor/orders", vendorOrderRoutes)
app.use("/api/vendor/report-analysis",vendorReportAnalysisRoutes);


app.use("/api/notification", notificationRoutes)
app.use("/api/leadResponse", leadResponseRoutes)

// adminRoutes
app.use("/api/admin", adminRoutes)
app.use("/api/admin/manufacturer", adminManufacturerRoutes)
app.use("/api/admin/vendor", adminVendorRoutes)
app.use("/api/admin/engineer", adminEngineerRoutes)
app.use("/api/admin/product", adminProductRoutes)
app.use("/api/admin/service", adminServicesRoutes)
app.use("/api/admin/lead", adminLeadManagementRoutes)
app.use("/api/admin/order", adminOrderRoutes)
app.use("/api/admin/popularCities", adminPopularCities)
app.use("/api/admin/customer", adminCustomerRoutes)
app.use("/api/admin/blog" , customerBlogRouters);



// engineerrs Routes
app.use("/api/engineer", engineerRoutes)
app.use("/api/engineer/lead", engineerLeadManagementRoutes)
app.use("/api/engineer/notification", engineerNotificationRoutes)
app.use("/api/engineer/product", engineerProductRoutes)
app.use("/api/engineer/inventory-request", engineerInventoryRequestRoutes)



// manufacturer routes
app.use("/api/manufacturer", manufacturerAuthRoutes)
app.use("/api/manufacturer/product", manufacturerProductRoutes)
app.use("/api/manufacturer/inventory", manufacturerInventoryRoutes)
app.use("/api/manufacturer/orders", manufacturerOrdersRoutes)


// customerRoutes
app.use("/api/customer", customerRoutes)
app.use("/api/customer/auth", customerAuthRoutes)
app.use("/api/customer/wishlist", customerWishlistRoutes);
app.use("/api/customer/order", customerOrderRoutes)
app.use("/api/customer/productReview", customerProductReviewRoutes)
app.use("/api/customer/servicesReview", customerServicesReviewRoutes)
app.use("/api/customer/city",popularCityRoute)
app.use("/api/customer/address", customerAddressRoutes);
app.use("/api/customer/home",customerHomePageRoutes);


server.listen(port, () => {
  console.log(`Server running on port ${port}`);
  console.log(`Socket.IO server ready`);
});

module.exports = { app, server, io };
