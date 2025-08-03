"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { X, Upload, Plus, Minus, Package, FileText, DollarSign, Settings, Sparkles, ImageIcon } from "lucide-react"
import { useAuth } from "@/lib/auth"

interface AddProductModalProps {
  isOpen: boolean
  onClose: () => void
  onProductAdded: (product: any) => void
}

export function AddProductModal({ isOpen, onClose, onProductAdded }: AddProductModalProps) {
  const { addProduct } = useAuth()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [currentStep, setCurrentStep] = useState(1)
  const [specifications, setSpecifications] = useState<Record<string, string>>({
    Material: "",
    Thickness: "",
    Size: "",
    Color: "",
  })

  const [formData, setFormData] = useState({
    name: "",
    category: "aluminum" as "aluminum" | "glass",
    description: "",
    price: "",
    currency: "INR",
    images: ["/placeholder.svg?height=300&width=400"],
  })

  const steps = [
    { id: 1, name: "Basic Info", icon: Package },
    { id: 2, name: "Details", icon: FileText },
    { id: 3, name: "Pricing", icon: DollarSign },
    { id: 4, name: "Images", icon: ImageIcon },
    { id: 5, name: "Specifications", icon: Settings },
  ]

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSpecificationChange = (key: string, value: string) => {
    setSpecifications((prev) => ({ ...prev, [key]: value }))
  }

  const addSpecification = () => {
    const newKey = `Specification ${Object.keys(specifications).length + 1}`
    setSpecifications((prev) => ({ ...prev, [newKey]: "" }))
  }

  const removeSpecification = (key: string) => {
    const newSpecs = { ...specifications }
    delete newSpecs[key]
    setSpecifications(newSpecs)
  }

  const handleNext = () => {
    if (currentStep < 5) setCurrentStep(currentStep + 1)
  }

  const handlePrevious = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      // 🔄 Await the API call properly
      const response = await addProduct({
        name: formData.name,
        category: formData.category,
        description: formData.description,
        price: Number.parseFloat(formData.price),
        currency: formData.currency,
        images: formData.images,
        specifications: specifications,
      })

      onProductAdded(response)
      onClose()

      // 🔄 Reset form
      setFormData({
        name: "",
        category: "aluminum",
        description: "",
        price: "",
        currency: "INR",
        images: ["/placeholder.svg?height=300&width=400"],
      })
      setSpecifications({
        Material: "",
        Thickness: "",
        Size: "",
        Color: "",
      })
      setCurrentStep(1)
    } catch (error) {
      console.error("Error adding product:", error)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <label htmlFor="name" className="block mb-2 font-medium text-gray-700 text-sm">
                Product Name *
              </label>
              <input
                type="text"
                id="name"
                name="name"
                required
                value={formData.name}
                onChange={handleInputChange}
                className="px-4 py-3 border border-gray-300 focus:border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 w-full transition-all"
                placeholder="Enter product name"
              />
            </div>

            <div>
              <label htmlFor="category" className="block mb-2 font-medium text-gray-700 text-sm">
                Category *
              </label>
              <select
                id="category"
                name="category"
                required
                value={formData.category}
                onChange={handleInputChange}
                className="px-4 py-3 border border-gray-300 focus:border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 w-full transition-all"
              >
                <option value="aluminum">Aluminum</option>
                <option value="glass">Glass</option>
              </select>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <div>
              <label htmlFor="description" className="block mb-2 font-medium text-gray-700 text-sm">
                Description *
              </label>
              <textarea
                id="description"
                name="description"
                required
                rows={6}
                value={formData.description}
                onChange={handleInputChange}
                className="px-4 py-3 border border-gray-300 focus:border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 w-full transition-all resize-none"
                placeholder="Describe your product in detail..."
              />
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <div className="gap-6 grid md:grid-cols-2">
              <div>
                <label htmlFor="price" className="block mb-2 font-medium text-gray-700 text-sm">
                  Price *
                </label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  required
                  min="0"
                  step="0.01"
                  value={formData.price}
                  onChange={handleInputChange}
                  className="px-4 py-3 border border-gray-300 focus:border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 w-full transition-all"
                  placeholder="0.00"
                />
              </div>

              <div>
                <label htmlFor="currency" className="block mb-2 font-medium text-gray-700 text-sm">
                  Currency
                </label>
                <select
                  id="currency"
                  name="currency"
                  value={formData.currency}
                  onChange={handleInputChange}
                  className="px-4 py-3 border border-gray-300 focus:border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 w-full transition-all"
                >
                  <option value="INR">INR (₹)</option>
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                </select>
              </div>
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <div>
              <label className="block mb-2 font-medium text-gray-700 text-sm">Product Images</label>
              <div className="p-8 border-2 border-gray-300 hover:border-blue-400 border-dashed rounded-lg text-center transition-colors">
                <Upload className="mx-auto mb-4 w-12 h-12 text-gray-400" />
                <p className="mb-2 text-gray-600">Click to upload images or drag and drop</p>
                <p className="text-gray-500 text-sm">PNG, JPG up to 10MB each (Max 5 images)</p>
                <Button className="mt-4" variant="outline">
                  Choose Files
                </Button>
              </div>
            </div>
          </div>
        )

      case 5:
        return (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <label className="block font-medium text-gray-700 text-sm">Specifications</label>
              <Button type="button" onClick={addSpecification} variant="outline" size="sm" className="flex items-center">
                <Plus className="mr-1 w-4 h-4" />
                Add Spec
              </Button>
            </div>

            <div className="space-y-3">
              {Object.entries(specifications).map(([key, value]) => (
                <div key={key} className="flex gap-3">
                  <input
                    type="text"
                    value={key}
                    onChange={(e) => {
                      const newSpecs = { ...specifications }
                      delete newSpecs[key]
                      newSpecs[e.target.value] = value
                      setSpecifications(newSpecs)
                    }}
                    className="flex-1 px-3 py-2 border border-gray-300 focus:border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="Specification name"
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleSpecificationChange(key, e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 focus:border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 transition-all"
                    placeholder="Specification value"
                  />
                  <Button
                    type="button"
                    onClick={() => removeSpecification(key)}
                    variant="outline"
                    size="sm"
                    className="px-3"
                  >
                    <Minus className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="z-[9999] fixed inset-0 flex justify-center items-center bg-black/60 backdrop-blur-md p-4">
      <div className="relative w-full max-w-4xl max-h-[95vh] overflow-y-auto">
        <Card className="bg-white shadow-2xl border-0 rounded-2xl overflow-hidden">
          <CardHeader className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-8 text-white">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600/20 to-purple-600/20"></div>
            <div className="top-0 right-0 absolute bg-white/10 rounded-full w-32 h-32 -translate-y-16 translate-x-16"></div>

            <button
              onClick={onClose}
              className="top-6 right-6 absolute flex justify-center items-center bg-white/20 hover:bg-white/30 rounded-full w-10 h-10 hover:scale-110 transition-all duration-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="z-10 relative">
              <div className="flex items-center mb-4">
                <div className="flex justify-center items-center bg-white/20 mr-4 rounded-xl w-12 h-12">
                  <Sparkles className="w-6 h-6 text-yellow-300" />
                </div>
                <div>
                  <CardTitle className="font-bold text-3xl">Add New Product</CardTitle>
                  <p className="text-blue-100 text-lg">List your product on Winsizer marketplace</p>
                </div>
              </div>

              <div className="flex items-center space-x-2 lg:space-x-4 mt-6 overflow-x-auto">
                {steps.map((step, index) => (
                  <div key={step.id} className="flex flex-shrink-0 items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                        currentStep >= step.id ? "bg-white text-blue-600" : "bg-white/20 text-white/60"
                      }`}
                    >
                      <step.icon className="w-5 h-5" />
                    </div>
                    <span
                      className={`ml-2 text-sm hidden lg:block ${
                        currentStep >= step.id ? "text-white" : "text-white/60"
                      }`}
                    >
                      {step.name}
                    </span>
                    {index < steps.length - 1 && (
                      <div
                        className={`w-4 lg:w-8 h-0.5 mx-2 lg:mx-4 ${
                          currentStep > step.id ? "bg-white" : "bg-white/20"
                        }`}
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </CardHeader>

          <CardContent className="p-8">
            <form onSubmit={handleSubmit}>
              <div className="mb-8">
                <h3 className="mb-6 font-bold text-gray-900 text-xl">
                  Step {currentStep}: {steps[currentStep - 1].name}
                </h3>
                {renderStepContent()}
              </div>

              <div className="flex justify-between">
                <Button
                  type="button"
                  onClick={handlePrevious}
                  disabled={currentStep === 1}
                  variant="outline"
                  className="px-6"
                >
                  Previous
                </Button>

                <div className="flex space-x-3">
                  {currentStep < 5 ? (
                    <Button
                      type="button"
                      onClick={handleNext}
                      className="bg-gradient-to-r from-blue-600 hover:from-blue-700 to-blue-700 hover:to-blue-800 px-6 text-white"
                    >
                      Next
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="bg-gradient-to-r from-green-600 hover:from-green-700 to-green-700 hover:to-green-800 disabled:opacity-50 shadow-lg hover:shadow-xl px-8 text-white transition-all duration-300"
                    >
                      {isSubmitting ? (
                        <div className="flex items-center">
                          <div className="mr-2 border-2 border-white border-t-transparent rounded-full w-5 h-5 animate-spin"></div>
                          Adding Product...
                        </div>
                      ) : (
                        <div className="flex items-center">
                          <Sparkles className="mr-2 w-5 h-5" />
                          Add Product
                        </div>
                      )}
                    </Button>
                  )}
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
