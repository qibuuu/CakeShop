import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FiChevronRight, FiGift, FiTruck, FiSmile, FiShield } from 'react-icons/fi'
import { productApi, categoryApi } from '../api'
import ProductCard from '../components/ProductCard'
import './Home.css'

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [featuredRes, categoriesRes] = await Promise.all([
          productApi.getFeatured(),
          categoryApi.getAll()
        ])
        setFeaturedProducts(featuredRes.data || [])
        setCategories(categoriesRes.data || [])
      } catch (err) {
        console.error('Error fetching home data', err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  return (
    <div className="home-container">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content container">
          <span className="hero-subtitle animated-fade-in">Ngọt Ngào Từ Trái Tim ❤️</span>
          <h1 className="hero-title animated-fade-in delay-100">
            Hương vị hảo hạng <br />
            Chạm tới <span className="text-gradient">cảm xúc</span>
          </h1>
          <p className="hero-desc animated-fade-in delay-200">
            Tại CakeShop, mỗi chiếc bánh là một tác phẩm nghệ thuật đầy tâm huyết, kết tinh từ những nguyên liệu sạch tự nhiên cao cấp nhất.
          </p>
          <div className="hero-actions animated-fade-in delay-300">
            <Link to="/products" className="btn btn-primary btn-lg">
              Mua Ngay Cực Hot <FiChevronRight />
            </Link>
            <Link to="/products?featured=true" className="btn btn-outline btn-lg">
              Bánh Bán Chạy
            </Link>
          </div>
        </div>
        <div className="hero-overlay"></div>
      </section>

      {/* Trust Badges */}
      <section className="features-section container">
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon"><FiTruck size={24} /></div>
            <div>
              <h3>Giao hàng hỏa tốc</h3>
              <p>Nhanh chóng trong 2h tại TP.HCM</p>
            </div>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><FiShield size={24} /></div>
            <div>
              <h3>Chất lượng 100%</h3>
              <p>Nguyên liệu tươi mới trong ngày</p>
            </div>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><FiGift size={24} /></div>
            <div>
              <h3>Quà tặng đi kèm</h3>
              <p>Tặng nến, đĩa và dao cắt bánh</p>
            </div>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><FiSmile size={24} /></div>
            <div>
              <h3>Hỗ trợ tận tâm</h3>
              <p>Tư vấn mẫu bánh thiết kế riêng</p>
            </div>
          </div>
        </div>
      </section>

      {/* Category Section */}
      <section className="categories-section container">
        <div className="section-header">
          <div>
            <span className="section-tagline">Lựa chọn của bạn</span>
            <h2 className="section-title">Danh mục bánh đa dạng</h2>
          </div>
        </div>

        <div className="categories-grid">
          {categories.length > 0 ? (
            categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.slug}`}
                className="category-item-card"
              >
                <div className="category-img-wrapper">
                  <img
                    src={cat.imageUrl || 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&auto=format&fit=crop&q=60'}
                    alt={cat.name}
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=400&auto=format&fit=crop&q=60'
                    }}
                  />
                </div>
                <h3>{cat.name}</h3>
                <p>{cat.description || 'Thưởng thức những chiếc bánh tuyệt vời'}</p>
              </Link>
            ))
          ) : (
            // Fallback mock categories if database empty
            ['Bánh Sinh Nhật', 'Bánh Mì & Butter', 'Bánh Kem Lạnh', 'Bánh Ngọt Cupcake'].map((catName, index) => {
              const mockSlugs = ['banh-sinh-nhat', 'banh-mi-butter', 'banh-kem-lanh', 'banh-ngot-cupcake']
              const mockImages = [
                'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&auto=format&fit=crop&q=60',
                'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=60',
                'https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=60',
                'https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&auto=format&fit=crop&q=60'
              ]
              return (
                <Link
                  key={index}
                  to={`/products?category=${mockSlugs[index]}`}
                  className="category-item-card"
                >
                  <div className="category-img-wrapper">
                    <img src={mockImages[index]} alt={catName} />
                  </div>
                  <h3>{catName}</h3>
                  <p>Mẫu mã đẹp đẽ, hương vị thơm ngon chất lượng</p>
                </Link>
              )
            })
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="featured-section container">
        <div className="section-header">
          <div>
            <span className="section-tagline">Best Sellers</span>
            <h2 className="section-title">Sản phẩm nổi bật bán chạy</h2>
          </div>
          <Link to="/products" className="btn btn-outline btn-sm">
            Xem Tất Cả
          </Link>
        </div>

        {loading ? (
          <div className="loading-spinner-container">
            <div className="spinner"></div>
          </div>
        ) : (
          <div className="products-grid">
            {featuredProducts.length > 0 ? (
              featuredProducts.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))
            ) : (
              <p className="no-data-text">Đang cập nhật danh sách bánh nổi bật...</p>
            )}
          </div>
        )}
      </section>

      {/* Special Offers Banner */}
      <section className="promo-banner container">
        <div className="promo-card">
          <div className="promo-text-side">
            <span className="promo-badge">ƯU ĐÃI THÁNG 6</span>
            <h2>Chào mừng bạn mới - Giảm ngay 10%</h2>
            <p>Nhập mã <strong className="promo-code">WELCOME10</strong> khi tiến hành đặt hàng để được áp dụng ưu đãi giảm giá 10% tổng đơn.</p>
            <Link to="/products" className="btn btn-primary">Mua ngay thôi</Link>
          </div>
          <div className="promo-img-side">
            <img src="https://images.unsplash.com/photo-1535141192574-5d4897c13636?w=600&auto=format&fit=crop&q=60" alt="Special cakes" />
          </div>
        </div>
      </section>
    </div>
  )
}
