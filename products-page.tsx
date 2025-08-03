"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Crown, Lock } from "lucide-react"
import { ProductCard } from "./product-card"
import { AddProductModal } from "./add-product-modal"
import { ProductDetailModal } from "./product-detail-modal"
import { SubscriptionModal } from "./subscription-modal"
import { useAuth } from "@/lib/auth"
import { toast } from "sonner"
import type { Product as AuthProduct } from "@/lib/auth"
import axiosInstance from "@/lib/axios"

type Product = AuthProduct & {
  productName: string
  clientId?: string
  description?: string
  category?: string
  imageUrl?: string
}

export function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("All")
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [isSubscriptionModalOpen, setIsSubscriptionModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false)
  const [checkingSubscription, setCheckingSubscription] = useState(false)

  const { user } = useAuth()

  const categories = ["All", "Windows", "Doors", "Glass", "Hardware", "Aluminum"]

  useEffect(() => {
    fetchProducts()
    if (user) {
      checkSubscriptionStatus()
    }
  }, [user])

  useEffect(() => {
    filterProducts()
  }, [products, searchTerm, selectedCategory])

  const fetchProducts = async () => {
    try {
      const { data } = await axiosInstance.get(
        `${process.env.NEXT_PUBLIC_API_URL}/backend/client/products/all`
      )
      setProducts(data)
    } catch (error) {
      console.error("Error fetching products:", error)
      toast.error("Failed to load products")
    } finally {
      setLoading(false)
    }
  }

  const checkSubscriptionStatus = async () => {
    if (!user?.mobileNumber) return
    setCheckingSubscription(true)
    try {
      const { data } = await axiosInstance.get(
        `/backend/client/subscription-status?mobileNumber=${user.mobileNumber}`
      )
      setHasActiveSubscription(data.hasActiveSubscription || false)
    } catch (error) {
      console.error("Error checking subscription:", error)
    } finally {
      setCheckingSubscription(false)
    }
  }

  const filterProducts = () => {
    const term = searchTerm.toLowerCase()
    const filtered = products.filter((product) => {
      const matchesSearch =
        product.productName?.toLowerCase().includes(term) ||
        product.description?.toLowerCase().includes(term)

      const matchesCategory =
        selectedCategory.toLowerCase() === "all" ||
        product.category?.toLowerCase().trim() === selectedCategory.toLowerCase()

      return matchesSearch && matchesCategory
    })

    setFilteredProducts(filtered)
  }

  const handleAddProduct = () => {
    if (!user) {
      toast.error("Please login to add products")
      return
    }

    if (!hasActiveSubscription) {
      setIsSubscriptionModalOpen(true)
      return
    }

    setIsAddModalOpen(true)
  }

  const handleProductAdded = async (productData: any) => {
    try {
      const response = await axiosInstance.post("/backend/client/products/add", productData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      if (response.status !== 200) {
        throw new Error("Failed to add product")
      }

      toast.success("Product added successfully!")
      setIsAddModalOpen(false)
      fetchProducts() // reload updated list
    } catch (error) {
      console.error("Error adding product:", error)
      toast.error("Failed to add product")
    }
  }

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product)
    setIsDetailModalOpen(true)
  }

  const handleSubscriptionSuccess = () => {
    setHasActiveSubscription(true)
    toast.success("Subscription activated! You can now add products.")
    checkSubscriptionStatus()
  }

  if (loading) {
    return (
      <div className="mx-auto px-4 py-8 container">
        <div className="flex justify-center items-center h-64">
          <div className="border-primary border-b-2 rounded-full w-8 h-8 animate-spin"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto px-4 py-8 container">
      {/* Header */}
      <div className="flex md:flex-row flex-col justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="font-bold text-3xl">Products</h1>
          <p className="text-muted-foreground">
            Discover our wide range of windows, doors, and accessories
          </p>
        </div>

        <div className="flex items-center gap-2">
          {user && (
            <>
              {hasActiveSubscription ? (
                <Badge variant="default" className="bg-green-500">
                  <Crown className="mr-1 w-3 h-3" />
                  Premium Active
                </Badge>
              ) : (
                <Badge variant="secondary">
                  <Lock className="mr-1 w-3 h-3" />
                  Free Plan
                </Badge>
              )}
            </>
          )}

          <Button onClick={handleAddProduct} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            Add Product
          </Button>
        </div>
      </div>

      {/* Subscription Prompt */}
      {user && !hasActiveSubscription && (
        <Card className="bg-orange-50 mb-6 border-orange-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <Crown className="w-5 h-5" />
              Upgrade to Premium
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="mb-4 text-orange-700">
              Subscribe to our premium plan to add unlimited products and access advanced features.
            </p>
            <Button onClick={() => setIsSubscriptionModalOpen(true)} className="bg-orange-600 hover:bg-orange-700">
              View Subscription Plans
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Search & Filter */}
      <div className="flex md:flex-row flex-col gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="top-1/2 left-3 absolute w-4 h-4 text-muted-foreground -translate-y-1/2 transform" />
          <Input
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>

        <div className="flex gap-2 overflow-x-auto">
          {categories.map((category) => (
            <Button
              key={category}
              variant={selectedCategory === category ? "default" : "outline"}
              onClick={() => setSelectedCategory(category)}
              className="whitespace-nowrap"
            >
              {category}
            </Button>
          ))}
        </div>
      </div>

      {/* Products */}
      {filteredProducts.length === 0 ? (
        <Card className="py-12 text-center">
          <CardContent>
            <div className="mb-4 text-muted-foreground">
              {searchTerm || selectedCategory !== "All"
                ? "No products found matching your criteria"
                : "No products available"}
            </div>
            {user && hasActiveSubscription && (
              <Button onClick={() => setIsAddModalOpen(true)}>
                <Plus className="mr-2 w-4 h-4" />
                Add First Product
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="gap-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              viewMode="grid"
              isOwner={user?.id === product.clientId}
              onClick={() => handleProductClick(product)}
            />
          ))}
        </div>
      )}

      {/* Modals */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onProductAdded={handleProductAdded}
      />

      <ProductDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        product={selectedProduct}
      />

      <SubscriptionModal
        isOpen={isSubscriptionModalOpen}
        onClose={() => setIsSubscriptionModalOpen(false)}
        onSubscribe={handleSubscriptionSuccess}
      />
    </div>
  )
}
