const Category = require("../models/category")

// get Random Integer
function getRandomInt(max) {
  return Math.floor(Math.random() * max)
}

// ================ create Category ================
exports.createCategory = async (req, res) => {
  try {
    // extract data
    const { name, description } = req.body

    // validation
    if (!name || !description) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      })
    }

    await Category.create({
      name,
      description,
    })

    return res.status(200).json({
      success: true,
      message: "Category created successfully",
    })
  } catch (error) {
    console.log("Error while creating Category")
    console.log(error)
    return res.status(500).json({
      success: false,
      message: "Error while creating Category",
      error: error.message,
    })
  }
}

// ================ get All Category ================
exports.showAllCategories = async (req, res) => {
  try {
    // get all category from DB
    const allCategories = await Category.find(
      {},
      { name: true, description: true }
    )

    // return response
    return res.status(200).json({
      success: true,
      data: allCategories,
      message: "All categories fetched successfully",
    })
  } catch (error) {
    console.log("Error while fetching all categories")
    console.log(error)
    return res.status(500).json({
      success: false,
      message: "Error while fetching all categories",
      error: error.message,
    })
  }
}

// ================ Get Category Page Details ================
exports.getCategoryPageDetails = async (req, res) => {
  try {
    const { categoryId } = req.body
    // console.log("PRINTING CATEGORY ID: ", categoryId);

    if (!categoryId) {
      return res.status(400).json({
        success: false,
        message: "categoryId is required",
      })
    }

    // 1️⃣ Selected Category + uske Published Courses
    const selectedCategory = await Category.findById(categoryId)
      .populate({
        path: "courses",
        match: { status: "Published" },
        populate: "ratingAndReviews",
      })
      .exec()

    if (!selectedCategory) {
      return res.status(404).json({
        success: false,
        message: "Category not found",
      })
    }

    if (!selectedCategory.courses || selectedCategory.courses.length === 0) {
      return res.status(404).json({
        success: false,
        data: null,
        message: "No courses found for the selected category.",
      })
    }

    // 2️⃣ Different Category (random) - sirf tab jab aur categories exist karti hain
    const categoriesExceptSelected = await Category.find({
      _id: { $ne: categoryId },
    }).exec()

    let differentCategory = null

    if (categoriesExceptSelected.length > 0) {
      const randomIndex = getRandomInt(categoriesExceptSelected.length)
      const randomCategoryId = categoriesExceptSelected[randomIndex]._id

      differentCategory = await Category.findById(randomCategoryId)
        .populate({
          path: "courses",
          match: { status: "Published" },
        })
        .exec()
    }

    // 3️⃣ Top-selling courses across all categories
    const allCategories = await Category.find()
      .populate({
        path: "courses",
        match: { status: "Published" },
        populate: {
          path: "instructor",
        },
      })
      .exec()

    const allCourses = allCategories.flatMap(
      (category) => category.courses || []
    )

    const mostSellingCourses = allCourses
      .sort((a, b) => {
        const aSold = a?.sold ?? (a?.studentsEnrolled?.length || 0)
        const bSold = b?.sold ?? (b?.studentsEnrolled?.length || 0)
        return bSold - aSold
      })
      .slice(0, 10)

    return res.status(200).json({
      success: true,
      data: {
        selectedCategory,
        differentCategory,
        mostSellingCourses,
      },
    })
  } catch (error) {
    console.error("GET_CATEGORY_PAGE_DETAILS_ERROR:", error)
    return res.status(500).json({
      success: false,
      message: "Internal server error",
      error: error.message,
    })
  }
}
