import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { FiSearch, FiSliders, FiX } from 'react-icons/fi'
import { productApi, categoryApi } from '../api'
import ProductCard from '../components/ProductCard'
import './Products.css'

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const searchParam = searchParams.get('search')
  const featuredParam = searchParams.get('featured')

  // State
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState(searchParam || '')
  const [selectedCategory, setSelectedCategory] = useState(categoryParam || '')
  const [sortBy, setSortBy] = useState('newest')
  const [showFiltersMobile, setShowFiltersMobile] = useState(false)

  // Pagination state
  const [page, setPage] = useState(0)
  const [totalPages, setTotalPages] = useState(1)

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await categoryApi.getAll()
        setCategories(res.data || [])
      } catch (err) {
        console.error('Error fetching categories', err)
      }
    }
    fetchCategories()
  }, [])

  useEffect(() => {
    // Sync searchParams to local state
    setSearchQuery(searchParam || '')
    setSelectedCategory(categoryParam || '')
  }, [searchParam, categoryParam])

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      try {
        const params = {
          page,
          size: 9,
          search: searchQuery || undefined,
          category: selectedCategory || undefined,
          featured: featuredParam === 'true' ? true : undefined,
          sort: sortBy
        }

        let res
        if (selectedCategory) {
          res = await productApi.getByCategorySlug(selectedCategory, params)
        } else {
          res = await productApi.getAll(params)
        }

        // Handle pageable response
        if (res.data && res.data.content) {
          setProducts(res.data.content)
          setTotalPages(res.data.totalPages || 1)
        } else if (Array.isArray(res.data)) {
          setProducts(res.data)
          setTotalPages(1)
        }
      } catch (err) {
        console.error('Error fetching products', err)
      } finally {
        setLoading(false)
      }
    }
    fetchProducts()
  }, [page, searchQuery, selectedCategory, featuredParam, sortBy])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setPage(0)
    const newParams = new URLSearchParams(searchParams)
    if (searchQuery) newParams.set('search', searchQuery)
    else newParams.delete('search')
    setSearchParams(newParams)
  }

  const handleCategorySelect = (slug) => {
    setPage(0)
    const newParams = new URLSearchParams(searchParams)
    if (slug) {
      newParams.set('category', slug)
      setSelectedCategory(slug)
    } else {
      newParams.delete('category')
      setSelectedCategory('')
    }
    setSearchParams(newParams)
    setShowFiltersMobile(false)
  }

  const clearAllFilters = () => {
    setSearchParams({})
    setSearchQuery('')
    setSelectedCategory('')
    setPage(0)
  }

  return (
    <div className="products-page-container container">
      {/* Banner */}
      <div className="products-banner">
        <h1>Thế Giới Bánh Ngọt Premium</h1>
        <p>Thưởng thức hương vị bánh ngọt hảo hạng đa dạng của tiệm bánh chúng tôi.</p>
      </div>

      <div className="products-content-layout">
        {/* Sidebar Filters */}
        <aside className={`filters-sidebar ${showFiltersMobile ? 'show' : ''}`}>
          <div className="sidebar-header">
            <h3>Bộ lọc tìm kiếm</h3>
            <button className="btn-close-sidebar" onClick={() => setShowFiltersMobile(false)}>
              <FiX size={20} />
            </button>
          </div>

          {/* Search Box */}
          <div className="filter-group">
            <h4 className="filter-title">Tìm kiếm</h4>
            <form onSubmit={handleSearchSubmit} className="sidebar-search-form">
              <input
                type="text"
                placeholder="Nhập tên bánh..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="form-input"
              />
              <button type="submit" className="btn btn-primary btn-sm">
                <FiSearch />
              </button>
            </form>
          </div>

          {/* Categories */}
          <div className="filter-group">
            <h4 className="filter-title">Danh mục bánh</h4>
            <ul className="filter-list">
              <li>
                <button
                  className={`filter-btn ${!selectedCategory ? 'active' : ''}`}
                  onClick={() => handleCategorySelect('')}
                >
                  Tất cả bánh
                </button>
              </li>
              {categories.map((cat) => (
                <li key={cat.id}>
                  <button
                    className={`filter-btn ${selectedCategory === cat.slug ? 'active' : ''}`}
                    onClick={() => handleCategorySelect(cat.slug)}
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Special Flag */}
          {(featuredParam || searchParam || categoryParam) && (
            <button className="btn btn-outline btn-sm btn-clear-filters w-100" onClick={clearAllFilters}>
              Xoá bộ lọc
            </button>
          )}
        </aside>

        {/* Products Main Area */}
        <main className="products-main-content">
          <div className="products-toolbar">
            <div className="toolbar-left">
              <button className="btn btn-outline btn-sm mobile-filter-trigger" onClick={() => setShowFiltersMobile(true)}>
                <FiSliders /> Bộ lọc
              </button>
              <p className="products-count-text">
                Hiển thị {products.length} sản phẩm
              </p>
            </div>
            <div className="toolbar-right">
              <label>Sắp xếp:</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="form-select"
              >
                <option value="newest">Mới nhất</option>
                <option value="price-asc">Giá tăng dần</option>
                <option value="price-desc">Giá giảm dần</option>
                <option value="name-asc">Tên A-Z</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading-spinner-container">
              <div className="spinner"></div>
            </div>
          ) : (
            <>
              {products.length > 0 ? (
                <div className="products-catalog-grid">
                  {products.map((prod) => (
                    <ProductCard key={prod.id} product={prod} />
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <span className="empty-icon">🧁</span>
                  <h3>Không tìm thấy sản phẩm</h3>
                  <p>Hãy thử tìm kiếm với từ khóa khác hoặc thay đổi bộ lọc.</p>
                  <button className="btn btn-primary btn-sm" onClick={clearAllFilters}>
                    Xem tất cả bánh
                  </button>
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="pagination-container">
                  <button
                    className="pagination-btn"
                    disabled={page === 0}
                    onClick={() => setPage(page - 1)}
                  >
                    Trước
                  </button>
                  {Array.from({ length: totalPages }).map((_, idx) => (
                    <button
                      key={idx}
                      className={`pagination-btn ${page === idx ? 'active' : ''}`}
                      onClick={() => setPage(idx)}
                    >
                      {idx + 1}
                    </button>
                  ))}
                  <button
                    className="pagination-btn"
                    disabled={page === totalPages - 1}
                    onClick={() => setPage(page + 1)}
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
