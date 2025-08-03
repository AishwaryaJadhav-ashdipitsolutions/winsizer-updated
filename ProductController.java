//
//
//package com.winsizer.controller;
//
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.core.io.Resource;
//import org.springframework.core.io.UrlResource;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.MediaType;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//import org.springframework.web.multipart.MultipartFile;
//
//import com.winsizer.entities.Product;
//import com.winsizer.repository.ProductRepository;
//import com.winsizer.service.ClientService;
//import com.winsizer.service.ProductService;
//
//import java.io.IOException;
//import java.nio.file.Files;
//import java.nio.file.Path;
//import java.nio.file.Paths;
//import java.nio.file.StandardCopyOption;
//import java.util.*;
//
//
//
//@RestController
//@RequestMapping("/backend/client/products")
//public class ProductController {
//
//    private static final String MEDIA_DIR = System.getProperty("user.home") + "/product-uploads/";
//
//    @Autowired
//    private ProductRepository productRepository;
//
//    @Autowired
//    private ProductService productService;
//    
//    @Autowired
//    private ClientService clientService;
//
//    @GetMapping("/all")
//    public ResponseEntity<List<Map<String, Object>>> getAllProducts() {
//        try {
//            List<Product> products = productRepository.findAll();
//            List<Map<String, Object>> productDTOs = new ArrayList<>();
//
//            for (Product product : products) {
//                Map<String, Object> productMap = new HashMap<>();
//                productMap.put("id", product.getId());
//                productMap.put("name", product.getProductName());
//                productMap.put("price", product.getPrice());
//                productMap.put("mobileNumber", product.getMobileNumber());
//                productMap.put("description", product.getDescription());
//
//                if (product.getMediaFileName() != null) {
//                    String imageUrl = "http://192.168.31.182:8080/backend/client/products/media/" + product.getMediaFileName();
//                    productMap.put("image", imageUrl);
//                }
//
//                productDTOs.add(productMap);
//            }
//
//            return ResponseEntity.ok(productDTOs);
//        } catch (Exception e) {
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//
//    @GetMapping("/{id}")
//    public ResponseEntity<?> getProductById(@PathVariable Long id) {
//        try {
//            Optional<Product> productOpt = productRepository.findById(id);
//            
//            if (productOpt.isPresent()) {
//                Product product = productOpt.get();
//                Map<String, Object> productMap = new HashMap<>();
//                productMap.put("id", product.getId());
//                productMap.put("name", product.getProductName());
//                productMap.put("price", product.getPrice());
//                productMap.put("mobileNumber", product.getMobileNumber());
//                productMap.put("description", product.getDescription());
//                
//                if (product.getMediaFileName() != null) {
//                    String imageUrl = "http://192.168.31.182:8080/backend/client/products/media/" + product.getMediaFileName();
//                    productMap.put("image", imageUrl);
//                }
//                
//                return ResponseEntity.ok(productMap);
//            } else {
//                return ResponseEntity.status(HttpStatus.NOT_FOUND)
//                        .body("Product with ID " + id + " not found");
//            }
//        } catch (Exception e) {
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to get product: " + e.getMessage());
//        }
//    }
//
//    @PostMapping("/add")
//    public ResponseEntity<String> addProduct(
//        @RequestParam String productName,
//        @RequestParam double price,
//        @RequestParam String mobileNumber,
//        @RequestParam String description,
//        @RequestParam(required = false) MultipartFile media
//    ) {
//        try {
//            // Check if the client has a premium subscription
//            boolean hasPremiumSubscription = clientService.canAddProductByMobile(mobileNumber);
//            
//            if (!hasPremiumSubscription) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("Premium subscription required to add products");
//            }
//            
//            Product product = new Product();
//            product.setProductName(productName);
//            product.setPrice(price);
//            product.setMobileNumber(mobileNumber);
//            product.setDescription(description);
//
//            if (media != null && !media.isEmpty()) {
//                String originalFilename = media.getOriginalFilename();
//                // Clean the filename
//                String cleanFilename = originalFilename.replaceAll("rn_image_picker_lib_temp_", "");
//                // Save the file
//                Path filePath = Paths.get(MEDIA_DIR, cleanFilename);
//                Files.copy(media.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
//                // Set the filename in the product
//                product.setMediaFileName(cleanFilename);
//            }
//
//            productRepository.save(product);
//            return ResponseEntity.ok("Product added successfully");
//        } catch (Exception e) {
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to add product: " + e.getMessage());
//        }
//    }
//
//    @GetMapping("/media/{filename}")
//    public ResponseEntity<Resource> getMedia(@PathVariable String filename) throws IOException {
//        Path filePath = Paths.get(MEDIA_DIR).resolve(filename).normalize();
//        Resource resource = new UrlResource(filePath.toUri());
//
//        if (resource.exists()) {
//            String contentType = Files.probeContentType(filePath);
//            return ResponseEntity.ok()
//                    .contentType(MediaType.parseMediaType(contentType))
//                    .body(resource);
//        } else {
//            return ResponseEntity.notFound().build();
//        }
//    }
//
//    @PutMapping("/update/{id}")
//    public ResponseEntity<String> updateProduct(
//            @PathVariable Long id,
//            @RequestParam String productName,
//            @RequestParam double price,
//            @RequestParam String mobileNumber,
//            @RequestParam String description,
//            @RequestParam(required = false) MultipartFile media
//    ) {
//        try {
//            // Check if the client has a premium subscription
//            boolean hasPremiumSubscription = clientService.canAddProductByMobile(mobileNumber);
//            
//            if (!hasPremiumSubscription) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("Premium subscription required to update products");
//            }
//            
//            Optional<Product> productOpt = productRepository.findById(id);
//            
//            if (!productOpt.isPresent()) {
//                return ResponseEntity.status(HttpStatus.NOT_FOUND)
//                        .body("Product with ID " + id + " not found");
//            }
//            
//            Product product = productOpt.get();
//            product.setProductName(productName);
//            product.setPrice(price);
//            product.setMobileNumber(mobileNumber);
//            product.setDescription(description);
//            
//            // Handle media update if provided
//            if (media != null && !media.isEmpty()) {
//                // Delete old file if exists
//                if (product.getMediaFileName() != null) {
//                    Path oldFilePath = Paths.get(MEDIA_DIR, product.getMediaFileName());
//                    Files.deleteIfExists(oldFilePath);
//                }
//                
//                // Save new file
//                String originalFilename = media.getOriginalFilename();
//                String cleanFilename = originalFilename.replaceAll("rn_image_picker_lib_temp_", "");
//                Path filePath = Paths.get(MEDIA_DIR, cleanFilename);
//                Files.copy(media.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
//                
//                product.setMediaFileName(cleanFilename);
//            }
//            
//            productRepository.save(product);
//            
//            return ResponseEntity.ok("Product updated successfully");
//        } catch (Exception e) {
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to update product: " + e.getMessage());
//        }
//    }
//
//    @DeleteMapping("/delete/{id}")
//    public ResponseEntity<String> deleteProduct(@PathVariable Long id) {
//        try {
//            Optional<Product> productOpt = productRepository.findById(id);
//            
//            if (!productOpt.isPresent()) {
//                return ResponseEntity.status(HttpStatus.NOT_FOUND)
//                        .body("Product with ID " + id + " not found");
//            }
//            
//            Product product = productOpt.get();
//            
//            // Check if the client has a premium subscription
//            boolean hasPremiumSubscription = clientService.canAddProductByMobile(product.getMobileNumber());
//            
//            if (!hasPremiumSubscription) {
//                return ResponseEntity.status(HttpStatus.FORBIDDEN)
//                        .body("Premium subscription required to delete products");
//            }
//            
//            // Delete media file if exists
//            if (product.getMediaFileName() != null) {
//                Path filePath = Paths.get(MEDIA_DIR, product.getMediaFileName());
//                Files.deleteIfExists(filePath);
//            }
//            
//            productRepository.delete(product);
//            
//            return ResponseEntity.ok("Product deleted successfully");
//        } catch (Exception e) {
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
//                    .body("Failed to delete product: " + e.getMessage());
//        }
//    }
//}


//
//package com.winsizer.controller;
//import java.io.IOException;
//import java.nio.file.Files;
//import java.nio.file.Path;
//import java.nio.file.Paths;
//
//import com.winsizer.entities.Product;
//import com.winsizer.service.ProductService;
//import com.winsizer.service.SubscriptionService;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//import org.springframework.web.multipart.MultipartFile;
//
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//
//@RestController
//@RequestMapping("/backend/client/products")
//@CrossOrigin(origins = "*")
//public class ProductController {
//
//    @Autowired
//    private ProductService productService;
//    
//    @Autowired
//    private SubscriptionService subscriptionService;
//
//    @GetMapping("/all")
//    public ResponseEntity<List<Product>> getAllProducts() {
//        try {
//            List<Product> products = productService.getAllProducts();
//            return ResponseEntity.ok(products);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//
//    @GetMapping("/{id}")
//    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
//        try {
//            Product product = productService.getProductById(id);
//            if (product != null) {
//                return ResponseEntity.ok(product);
//            } else {
//                return ResponseEntity.notFound().build();
//            }
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//
//    @PostMapping("/add")
//    public ResponseEntity<Map<String, Object>> addProduct(
//            @RequestParam("productName") String productName,
//            @RequestParam("price") Double price,
//            @RequestParam("mobileNumber") String mobileNumber,
//            @RequestParam("description") String description,
//            @RequestParam(value = "media", required = false) MultipartFile media,
//            @RequestHeader(value = "X-Mobile-Number", required = false) String headerMobileNumber) {
//        
//        try {
//            // Use mobile number from header if available, otherwise use from form data
//            String validationMobileNumber = headerMobileNumber != null ? headerMobileNumber : mobileNumber;
//            
//            System.out.println("Adding product for mobile number: " + validationMobileNumber);
//            
//            // Check subscription status using the mobile number
//            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(validationMobileNumber);
//            
//            System.out.println("Subscription check result for " + validationMobileNumber + ": " + hasValidSubscription);
//            
//            if (!hasValidSubscription) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Premium subscription required to add products");
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//            }
//
//            // Create and save product
//            Product product = productService.createProduct(productName, price, mobileNumber, description, media);
//            
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "success");
//            response.put("message", "Product added successfully");
//            response.put("product", product);
//            
//            return ResponseEntity.ok(response);
//            
//        } catch (Exception e) {
//            System.err.println("Error adding product: " + e.getMessage());
//            e.printStackTrace();
//            
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "error");
//            response.put("message", "Failed to add product: " + e.getMessage());
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//        }
//    }
//
//    @PutMapping("/update/{id}")
//    public ResponseEntity<Map<String, Object>> updateProduct(
//            @PathVariable Long id,
//            @RequestParam("productName") String productName,
//            @RequestParam("price") Double price,
//            @RequestParam("mobileNumber") String mobileNumber,
//            @RequestParam("description") String description,
//            @RequestParam(value = "media", required = false) MultipartFile media,
//            @RequestHeader(value = "X-Mobile-Number", required = false) String headerMobileNumber) {
//        
//        try {
//            // Use mobile number from header if available, otherwise use from form data
//            String validationMobileNumber = headerMobileNumber != null ? headerMobileNumber : mobileNumber;
//            
//            // Check subscription status
//            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(validationMobileNumber);
//            
//            if (!hasValidSubscription) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Premium subscription required to update products");
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//            }
//
//            // Update product
//            Product product = productService.updateProduct(id, productName, price, mobileNumber, description, media);
//            
//            if (product != null) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "success");
//                response.put("message", "Product updated successfully");
//                response.put("product", product);
//                return ResponseEntity.ok(response);
//            } else {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Product not found");
//                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
//            }
//            
//        } catch (Exception e) {
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "error");
//            response.put("message", "Failed to update product: " + e.getMessage());
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//        }
//    }
//
//    @DeleteMapping("/delete/{id}")
//    public ResponseEntity<Map<String, Object>> deleteProduct(
//            @PathVariable Long id,
//            @RequestHeader(value = "X-Mobile-Number", required = true) String mobileNumber) {
//        
//        try {
//            // Check subscription status
//            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(mobileNumber);
//            
//            if (!hasValidSubscription) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Premium subscription required to delete products");
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//            }
//
//            // Delete product
//            boolean deleted = productService.deleteProduct(id);
//            
//            Map<String, Object> response = new HashMap<>();
//            if (deleted) {
//                response.put("status", "success");
//                response.put("message", "Product deleted successfully");
//                return ResponseEntity.ok(response);
//            } else {
//                response.put("status", "error");
//                response.put("message", "Product not found");
//                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
//            }
//            
//        } catch (Exception e) {
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "error");
//            response.put("message", "Failed to delete product: " + e.getMessage());
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//        }
//    }
//
////    @GetMapping("/media/{filename}")
////    public ResponseEntity<byte[]> getProductMedia(@PathVariable String filename) {
////        try {
////            byte[] mediaData = productService.getProductMedia(filename);
////            if (mediaData != null) {
////                return ResponseEntity.ok()
////                    .header("Content-Type", "application/octet-stream")
////                    .body(mediaData);
////            } else {
////                return ResponseEntity.notFound().build();
////            }
////        } catch (Exception e) {
////            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
////        }
////    }
//    
//   
//    @GetMapping("/media/{filename:.+}")
//    public ResponseEntity<byte[]> getProductMedia(@PathVariable String filename) {
//        try {
//            String mediaDir = System.getProperty("user.home") + "/product-uploads/";
//            Path filePath = Paths.get(mediaDir, filename);
//
//            System.out.println("🔍 Looking for file at: " + filePath.toAbsolutePath());
//
//            if (!Files.exists(filePath)) {
//                System.err.println("❌ File not found: " + filePath);
//                return ResponseEntity.notFound().build();
//            }
//
//            byte[] media = Files.readAllBytes(filePath);
//            String contentType = Files.probeContentType(filePath);
//            if (contentType == null) {
//                contentType = "application/octet-stream";
//            }
//
//            return ResponseEntity.ok()
//                    .header("Content-Type", contentType)
//                    .body(media);
//        } catch (IOException e) {
//            System.err.println("🔥 Failed to load media file: " + e.getMessage());
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//
//
//
//}

//all ok code but product save into desk folder
//package com.winsizer.controller;
//
//import java.io.IOException;
//import java.nio.file.Files;
//import java.nio.file.Path;
//import java.nio.file.Paths;
//import com.winsizer.entities.Product;
//import com.winsizer.service.ProductService;
//import com.winsizer.service.SubscriptionService;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.MediaType;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//import org.springframework.web.multipart.MultipartFile;
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//
//@RestController
//@RequestMapping("/backend/client/products")
//@CrossOrigin(origins = "*")
//public class ProductController {
//
//    @Autowired
//    private ProductService productService;
//
//    @Autowired
//    private SubscriptionService subscriptionService;
//
//    @GetMapping("/all")
//    public ResponseEntity<List<Product>> getAllProducts() {
//        try {
//            List<Product> products = productService.getAllProducts();
//            return ResponseEntity.ok(products);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//
//    @GetMapping("/{id}")
//    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
//        try {
//            Product product = productService.getProductById(id);
//            if (product != null) {
//                return ResponseEntity.ok(product);
//            } else {
//                return ResponseEntity.notFound().build();
//            }
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//
//    @PostMapping("/add")
//    public ResponseEntity<Map<String, Object>> addProduct(
//            @RequestParam("productName") String productName,
//            @RequestParam("price") Double price,
//            @RequestParam("mobileNumber") String mobileNumber,
//            @RequestParam("description") String description,
//            @RequestParam(value = "media", required = false) MultipartFile media,
//            @RequestHeader(value = "X-Mobile-Number", required = false) String headerMobileNumber) {
//        try {
//            String validationMobileNumber = headerMobileNumber != null ? headerMobileNumber : mobileNumber;
//            System.out.println("Adding product for mobile number: " + validationMobileNumber);
//
//            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(validationMobileNumber);
//            System.out.println("Subscription check result for " + validationMobileNumber + ": " + hasValidSubscription);
//
//            if (!hasValidSubscription) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Premium subscription required to add products");
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//            }
//
//            Product product = productService.createProduct(productName, price, mobileNumber, description, media);
//            
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "success");
//            response.put("message", "Product added successfully");
//            response.put("product", product);
//            return ResponseEntity.ok(response);
//
//        } catch (Exception e) {
//            System.err.println("Error adding product: " + e.getMessage());
//            e.printStackTrace();
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "error");
//            response.put("message", "Failed to add product: " + e.getMessage());
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//        }
//    }
//
//    @PutMapping("/update/{id}")
//    public ResponseEntity<Map<String, Object>> updateProduct(
//            @PathVariable Long id,
//            @RequestParam("productName") String productName,
//            @RequestParam("price") Double price,
//            @RequestParam("mobileNumber") String mobileNumber,
//            @RequestParam("description") String description,
//            @RequestParam(value = "media", required = false) MultipartFile media,
//            @RequestHeader(value = "X-Mobile-Number", required = false) String headerMobileNumber) {
//        try {
//            String validationMobileNumber = headerMobileNumber != null ? headerMobileNumber : mobileNumber;
//
//            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(validationMobileNumber);
//            if (!hasValidSubscription) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Premium subscription required to update products");
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//            }
//
//            Product product = productService.updateProduct(id, productName, price, mobileNumber, description, media);
//            if (product != null) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "success");
//                response.put("message", "Product updated successfully");
//                response.put("product", product);
//                return ResponseEntity.ok(response);
//            } else {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Product not found");
//                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
//            }
//        } catch (Exception e) {
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "error");
//            response.put("message", "Failed to update product: " + e.getMessage());
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//        }
//    }
//
//    @DeleteMapping("/delete/{id}")
//    public ResponseEntity<Map<String, Object>> deleteProduct(
//            @PathVariable Long id,
//            @RequestHeader(value = "X-Mobile-Number", required = true) String mobileNumber) {
//        try {
//            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(mobileNumber);
//            if (!hasValidSubscription) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Premium subscription required to delete products");
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//            }
//
//            boolean deleted = productService.deleteProduct(id);
//            Map<String, Object> response = new HashMap<>();
//            if (deleted) {
//                response.put("status", "success");
//                response.put("message", "Product deleted successfully");
//                return ResponseEntity.ok(response);
//            } else {
//                response.put("status", "error");
//                response.put("message", "Product not found");
//                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
//            }
//        } catch (Exception e) {
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "error");
//            response.put("message", "Failed to delete product: " + e.getMessage());
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//        }
//    }
//
//    // ✅ FIXED: Updated media endpoint with better error handling
//    @GetMapping("/media/{filename:.+}")
//    public ResponseEntity<byte[]> getProductMedia(@PathVariable String filename) {
//        try {
//            String mediaDir = System.getProperty("user.home") + "/product-uploads/";
//            Path filePath = Paths.get(mediaDir, filename);
//            
//            System.out.println("🔍 Looking for file at: " + filePath.toAbsolutePath());
//            
//            if (!Files.exists(filePath)) {
//                System.err.println("❌ File not found: " + filePath);
//                return ResponseEntity.notFound().build();
//            }
//
//            byte[] media = Files.readAllBytes(filePath);
//            String contentType = Files.probeContentType(filePath);
//            
//            if (contentType == null) {
//                // Determine content type based on file extension
//                String fileName = filename.toLowerCase();
//                if (fileName.endsWith(".jpg") || fileName.endsWith(".jpeg")) {
//                    contentType = MediaType.IMAGE_JPEG_VALUE;
//                } else if (fileName.endsWith(".png")) {
//                    contentType = MediaType.IMAGE_PNG_VALUE;
//                } else if (fileName.endsWith(".gif")) {
//                    contentType = MediaType.IMAGE_GIF_VALUE;
//                } else if (fileName.endsWith(".mp4")) {
//                    contentType = "video/mp4";
//                } else {
//                    contentType = MediaType.APPLICATION_OCTET_STREAM_VALUE;
//                }
//            }
//
//            System.out.println("✅ Serving file: " + filename + " with content-type: " + contentType);
//            
//            return ResponseEntity.ok()
//                    .header("Content-Type", contentType)
//                    .header("Cache-Control", "max-age=3600")
//                    .body(media);
//
//        } catch (IOException e) {
//            System.err.println("🔥 Failed to load media file: " + e.getMessage());
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//}
//package com.winsizer.controller;
//
//import java.io.IOException;
//import com.winsizer.entities.Product;
//import com.winsizer.service.ProductService;
//import com.winsizer.service.SubscriptionService;
//import com.winsizer.service.FileStorageService;
//import org.springframework.beans.factory.annotation.Autowired;
//import org.springframework.http.HttpStatus;
//import org.springframework.http.MediaType;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//import org.springframework.web.multipart.MultipartFile;
//import org.springframework.core.io.Resource;
//
//import java.util.HashMap;
//import java.util.List;
//import java.util.Map;
//
//@RestController
//@RequestMapping("/backend/client/products")
//@CrossOrigin(origins = "*")
//public class ProductController {
//
//    @Autowired
//    private ProductService productService;
//
//    @Autowired
//    private SubscriptionService subscriptionService;
//    
//    @Autowired
//    private FileStorageService fileStorageService; // ✅ Add FileStorageService
//
//    @GetMapping("/all")
//    public ResponseEntity<List<Product>> getAllProducts() {
//        try {
//            List<Product> products = productService.getAllProducts();
//            return ResponseEntity.ok(products);
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//
//    @GetMapping("/{id}")
//    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
//        try {
//            Product product = productService.getProductById(id);
//            if (product != null) {
//                return ResponseEntity.ok(product);
//            } else {
//                return ResponseEntity.notFound().build();
//            }
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//
//    @PostMapping("/add")
//    public ResponseEntity<Map<String, Object>> addProduct(
//            @RequestParam("productName") String productName,
//            @RequestParam("price") Double price,
//            @RequestParam("mobileNumber") String mobileNumber,
//            @RequestParam("description") String description,
//            @RequestParam(value = "media", required = false) MultipartFile media,
//            @RequestHeader(value = "X-Mobile-Number", required = false) String headerMobileNumber) {
//        try {
//            String validationMobileNumber = headerMobileNumber != null ? headerMobileNumber : mobileNumber;
//            System.out.println("Adding product for mobile number: " + validationMobileNumber);
//
//            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(validationMobileNumber);
//            System.out.println("Subscription check result for " + validationMobileNumber + ": " + hasValidSubscription);
//
//            if (!hasValidSubscription) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Premium subscription required to add products");
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//            }
//
//            Product product = productService.createProduct(productName, price, mobileNumber, description, media);
//
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "success");
//            response.put("message", "Product added successfully");
//            response.put("product", product);
//            return ResponseEntity.ok(response);
//
//        } catch (Exception e) {
//            System.err.println("Error adding product: " + e.getMessage());
//            e.printStackTrace();
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "error");
//            response.put("message", "Failed to add product: " + e.getMessage());
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//        }
//    }
//
//    @PutMapping("/update/{id}")
//    public ResponseEntity<Map<String, Object>> updateProduct(
//            @PathVariable Long id,
//            @RequestParam("productName") String productName,
//            @RequestParam("price") Double price,
//            @RequestParam("mobileNumber") String mobileNumber,
//            @RequestParam("description") String description,
//            @RequestParam(value = "media", required = false) MultipartFile media,
//            @RequestHeader(value = "X-Mobile-Number", required = false) String headerMobileNumber) {
//        try {
//            String validationMobileNumber = headerMobileNumber != null ? headerMobileNumber : mobileNumber;
//
//            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(validationMobileNumber);
//            if (!hasValidSubscription) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Premium subscription required to update products");
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//            }
//
//            Product product = productService.updateProduct(id, productName, price, mobileNumber, description, media);
//            if (product != null) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "success");
//                response.put("message", "Product updated successfully");
//                response.put("product", product);
//                return ResponseEntity.ok(response);
//            } else {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Product not found");
//                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
//            }
//        } catch (Exception e) {
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "error");
//            response.put("message", "Failed to update product: " + e.getMessage());
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//        }
//    }
//
//    @DeleteMapping("/delete/{id}")
//    public ResponseEntity<Map<String, Object>> deleteProduct(
//            @PathVariable Long id,
//            @RequestHeader(value = "X-Mobile-Number", required = true) String mobileNumber) {
//        try {
//            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(mobileNumber);
//            if (!hasValidSubscription) {
//                Map<String, Object> response = new HashMap<>();
//                response.put("status", "error");
//                response.put("message", "Premium subscription required to delete products");
//                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
//            }
//
//            boolean deleted = productService.deleteProduct(id);
//            Map<String, Object> response = new HashMap<>();
//            if (deleted) {
//                response.put("status", "success");
//                response.put("message", "Product deleted successfully");
//                return ResponseEntity.ok(response);
//            } else {
//                response.put("status", "error");
//                response.put("message", "Product not found");
//                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
//            }
//        } catch (Exception e) {
//            Map<String, Object> response = new HashMap<>();
//            response.put("status", "error");
//            response.put("message", "Failed to delete product: " + e.getMessage());
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
//        }
//    }
//
//    // ✅ UPDATED: Use FileStorageService for media serving
//    @GetMapping("/media/{filename:.+}")
//    public ResponseEntity<Resource> getProductMedia(@PathVariable String filename) {
//        try {
//            System.out.println("🔍 Looking for product media file: " + filename);
//            
//            Resource resource = fileStorageService.loadProductMediaAsResource(filename);
//            
//            if (resource.exists() && resource.isReadable()) {
//                String contentType = "application/octet-stream";
//                
//                // Determine content type based on file extension
//                String fileName = filename.toLowerCase();
//                if (fileName.endsWith(".jpg") || fileName.endsWith(".jpeg")) {
//                    contentType = MediaType.IMAGE_JPEG_VALUE;
//                } else if (fileName.endsWith(".png")) {
//                    contentType = MediaType.IMAGE_PNG_VALUE;
//                } else if (fileName.endsWith(".gif")) {
//                    contentType = MediaType.IMAGE_GIF_VALUE;
//                } else if (fileName.endsWith(".mp4")) {
//                    contentType = "video/mp4";
//                } else if (fileName.endsWith(".webp")) {
//                    contentType = "image/webp";
//                }
//                
//                System.out.println("✅ Serving file: " + filename + " with content-type: " + contentType);
//                
//                return ResponseEntity.ok()
//                        .header("Content-Type", contentType)
//                        .header("Cache-Control", "max-age=3600")
//                        .body(resource);
//            } else {
//                System.err.println("❌ File not found or not readable: " + filename);
//                return ResponseEntity.notFound().build();
//            }
//            
//        } catch (IOException e) {
//            System.err.println("🔥 Failed to load media file: " + e.getMessage());
//            e.printStackTrace();
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
//        }
//    }
//}
package com.winsizer.controller;

import java.io.IOException;
import com.winsizer.entities.Product;
import com.winsizer.service.ProductService;
import com.winsizer.service.SubscriptionService;
import com.winsizer.service.FileStorageService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.core.io.Resource;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/backend/client/products")
@CrossOrigin(origins = "*")
public class ProductController {

    @Autowired
    private ProductService productService;

    @Autowired
    private SubscriptionService subscriptionService;
        
    @Autowired
    private FileStorageService fileStorageService;

    @GetMapping("/all")
    public ResponseEntity<List<Product>> getAllProducts() {
        try {
            List<Product> products = productService.getAllProducts();
            return ResponseEntity.ok(products);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    @GetMapping("/user/{mobileNumber}")
    public ResponseEntity<Map<String, Object>> getProductsByMobileNumber(@PathVariable String mobileNumber) {
        try {
            System.out.println("Fetching products for mobile number: " + mobileNumber);
            String cleanMobileNumber = mobileNumber.startsWith("+91") ? mobileNumber.substring(3) : mobileNumber;
            List<Product> products = productService.getProductsByMobileNumber(cleanMobileNumber);
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("products", products);
            response.put("count", products.size());
            
            System.out.println("Found " + products.size() + " products for mobile number: " + cleanMobileNumber);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Error fetching products by mobile number: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", "Failed to fetch products: " + e.getMessage());
            response.put("products", List.of());
            response.put("count", 0);
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/my-products")
    public ResponseEntity<Map<String, Object>> getMyProducts(
            @RequestHeader(value = "X-Mobile-Number", required = true) String mobileNumber) {
        try {
            System.out.println("Fetching my products for mobile number: " + mobileNumber);
            String cleanMobileNumber = mobileNumber.startsWith("+91") ? mobileNumber.substring(3) : mobileNumber;
            List<Product> products = productService.getProductsByMobileNumber(cleanMobileNumber);
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("products", products);
            response.put("count", products.size());
            
            System.out.println("Found " + products.size() + " products for user: " + cleanMobileNumber);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Error fetching my products: " + e.getMessage());
            e.printStackTrace();
            
            Map<String, Object> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", "Failed to fetch your products: " + e.getMessage());
            response.put("products", List.of());
            response.put("count", 0);
            
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> getProductById(@PathVariable Long id) {
        try {
            Product product = productService.getProductById(id);
            if (product != null) {
                return ResponseEntity.ok(product);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }

    // ✅ UPDATED: Enhanced error handling and logging for product creation
    @PostMapping("/add")
    public ResponseEntity<Map<String, Object>> addProduct(
            @RequestParam("productName") String productName,
            @RequestParam("price") Double price,
            @RequestParam("mobileNumber") String mobileNumber,
            @RequestParam("description") String description,
            @RequestParam(value = "media", required = false) MultipartFile media,
            @RequestHeader(value = "X-Mobile-Number", required = false) String headerMobileNumber) {
        try {
            String validationMobileNumber = headerMobileNumber != null ? headerMobileNumber : mobileNumber;
            System.out.println("Adding product for mobile number: " + validationMobileNumber);

            // Clean mobile number
            String cleanMobileNumber = validationMobileNumber.startsWith("+91") ? 
                validationMobileNumber.substring(3) : validationMobileNumber;
            System.out.println("Cleaned mobile number: " + cleanMobileNumber);

            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(validationMobileNumber);
            System.out.println("Subscription check result for " + validationMobileNumber + ": " + hasValidSubscription);

            if (!hasValidSubscription) {
                Map<String, Object> response = new HashMap<>();
                response.put("status", "error");
                response.put("message", "Premium subscription required to add products");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }

            // ✅ Use cleaned mobile number for product creation
            Product product = productService.createProduct(productName, price, cleanMobileNumber, description, media);

            // ✅ Create a safe response without lazy-loaded entities
            Map<String, Object> productResponse = new HashMap<>();
            productResponse.put("id", product.getId());
            productResponse.put("productName", product.getProductName());
            productResponse.put("price", product.getPrice());
            productResponse.put("mobileNumber", product.getMobileNumber());
            productResponse.put("description", product.getDescription());
            productResponse.put("mediaFileName", product.getMediaFileName());
            productResponse.put("clientId", product.getClientId());

            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Product added successfully");
            response.put("product", productResponse);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            System.err.println("Error adding product: " + e.getMessage());
            e.printStackTrace();
            Map<String, Object> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", "Failed to add product: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/update/{id}")
    public ResponseEntity<Map<String, Object>> updateProduct(
            @PathVariable Long id,
            @RequestParam("productName") String productName,
            @RequestParam("price") Double price,
            @RequestParam("mobileNumber") String mobileNumber,
            @RequestParam("description") String description,
            @RequestParam(value = "media", required = false) MultipartFile media,
            @RequestHeader(value = "X-Mobile-Number", required = false) String headerMobileNumber) {
        try {
            String validationMobileNumber = headerMobileNumber != null ? headerMobileNumber : mobileNumber;
            String cleanValidationNumber = validationMobileNumber.startsWith("+91") ? 
                validationMobileNumber.substring(3) : validationMobileNumber;
                
            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(validationMobileNumber);

            if (!hasValidSubscription) {
                Map<String, Object> response = new HashMap<>();
                response.put("status", "error");
                response.put("message", "Premium subscription required to update products");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }

            Product product = productService.updateProduct(id, productName, price, cleanValidationNumber, description, media);
            if (product != null) {
                // ✅ Create a safe response without lazy-loaded entities
                Map<String, Object> productResponse = new HashMap<>();
                productResponse.put("id", product.getId());
                productResponse.put("productName", product.getProductName());
                productResponse.put("price", product.getPrice());
                productResponse.put("mobileNumber", product.getMobileNumber());
                productResponse.put("description", product.getDescription());
                productResponse.put("mediaFileName", product.getMediaFileName());
                productResponse.put("clientId", product.getClientId());

                Map<String, Object> response = new HashMap<>();
                response.put("status", "success");
                response.put("message", "Product updated successfully");
                response.put("product", productResponse);
                return ResponseEntity.ok(response);
            } else {
                Map<String, Object> response = new HashMap<>();
                response.put("status", "error");
                response.put("message", "Product not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", "Failed to update product: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<Map<String, Object>> deleteProduct(
            @PathVariable Long id,
            @RequestHeader(value = "X-Mobile-Number", required = true) String mobileNumber) {
        try {
            boolean hasValidSubscription = subscriptionService.hasValidPremiumSubscriptionByMobile(mobileNumber);
            if (!hasValidSubscription) {
                Map<String, Object> response = new HashMap<>();
                response.put("status", "error");
                response.put("message", "Premium subscription required to delete products");
                return ResponseEntity.status(HttpStatus.FORBIDDEN).body(response);
            }

            boolean deleted = productService.deleteProduct(id);
            Map<String, Object> response = new HashMap<>();
            if (deleted) {
                response.put("status", "success");
                response.put("message", "Product deleted successfully");
                return ResponseEntity.ok(response);
            } else {
                response.put("status", "error");
                response.put("message", "Product not found");
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
            }
        } catch (Exception e) {
            Map<String, Object> response = new HashMap<>();
            response.put("status", "error");
            response.put("message", "Failed to delete product: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/media/{filename:.+}")
    public ResponseEntity<Resource> getProductMedia(@PathVariable String filename) {
        try {
            System.out.println("🔍 Looking for product media file: " + filename);
                        
            Resource resource = fileStorageService.loadProductMediaAsResource(filename);
                        
            if (resource.exists() && resource.isReadable()) {
                String contentType = "application/octet-stream";
                                
                String fileName = filename.toLowerCase();
                if (fileName.endsWith(".jpg") || fileName.endsWith(".jpeg")) {
                    contentType = MediaType.IMAGE_JPEG_VALUE;
                } else if (fileName.endsWith(".png")) {
                    contentType = MediaType.IMAGE_PNG_VALUE;
                } else if (fileName.endsWith(".gif")) {
                    contentType = MediaType.IMAGE_GIF_VALUE;
                } else if (fileName.endsWith(".mp4")) {
                    contentType = "video/mp4";
                } else if (fileName.endsWith(".webp")) {
                    contentType = "image/webp";
                }
                                
                System.out.println("✅ Serving file: " + filename + " with content-type: " + contentType);
                                
                return ResponseEntity.ok()
                        .header("Content-Type", contentType)
                        .header("Cache-Control", "max-age=3600")
                        .body(resource);
            } else {
                System.err.println("❌ File not found or not readable: " + filename);
                return ResponseEntity.notFound().build();
            }
                    
        } catch (IOException e) {
            System.err.println("🔥 Failed to load media file: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(null);
        }
    }
}
