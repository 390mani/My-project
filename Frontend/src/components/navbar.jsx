import React, { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { FaCartShopping } from "react-icons/fa6";
import { CgProfile } from "react-icons/cg";
import { CiHeart } from "react-icons/ci";
import { getCart, getProfile, logoutUser } from '../api'
import { FiSearch } from 'react-icons/fi'
import { AiOutlineLogout } from "react-icons/ai"

function Navbar() {
    const [open, setOpen] = useState(false)
    const [showMobileSearch, setShowMobileSearch] = useState(false)
    const navigate = useNavigate()

    const [user, setUser] = useState(() => {
        const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null
        return raw ? JSON.parse(raw) : null
    })
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    const getCartCount = () => {
        const cart = JSON.parse(localStorage.getItem('cart') || '[]')
        if (Array.isArray(cart) && cart.length > 0) {
            return cart.reduce((sum, item) => sum + (item.quantity || 1), 0)
        }
        const serverCount = Number(localStorage.getItem('cartCount') || 0)
        return Number.isNaN(serverCount) ? 0 : serverCount
    }
    const getFavoriteCount = (currentUser) => {
        const localFavorites = JSON.parse(localStorage.getItem('favorites') || '[]')
        if (currentUser && Array.isArray(currentUser.favorites)) {
            return currentUser.favorites.length || localFavorites.length
        }
        return localFavorites.length
    }
    const [cartCount, setCartCount] = useState(() => getCartCount())
    const [favCount, setFavCount] = useState(() => getFavoriteCount(user))

    useEffect(() => {
        if (!token) return
        getProfile()
            .then(r => {
                const nextUser = r.data.user
                setUser(nextUser)
                localStorage.setItem('user', JSON.stringify(nextUser))
                window.dispatchEvent(new Event('user-updated'))
            })
            .catch(() => {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                setUser(null)
                window.dispatchEvent(new Event('user-updated'))
            })
    }, [token])

    useEffect(() => {
        if (!token) return
        getCart()
            .then((res) => {
                const count = (res.data?.cart?.items || []).reduce((sum, item) => sum + Number(item.quantity || 1), 0)
                localStorage.setItem('cartCount', String(count))
                window.dispatchEvent(new Event('cart-updated'))
            })
            .catch(() => {
                localStorage.setItem('cartCount', '0')
                window.dispatchEvent(new Event('cart-updated'))
            })
    }, [token])

    useEffect(() => {
        const updateCounts = () => {
            const rawUser = localStorage.getItem('user')
            const storedUser = rawUser ? JSON.parse(rawUser) : null
            setCartCount(getCartCount())
            setFavCount(getFavoriteCount(storedUser))
        }
        updateCounts()
        window.addEventListener('storage', updateCounts)
        window.addEventListener('cart-updated', updateCounts)
        window.addEventListener('favorites-updated', updateCounts)
        window.addEventListener('user-updated', updateCounts)
        window.addEventListener('focus', updateCounts)
        return () => {
            window.removeEventListener('storage', updateCounts)
            window.removeEventListener('cart-updated', updateCounts)
            window.removeEventListener('favorites-updated', updateCounts)
            window.removeEventListener('user-updated', updateCounts)
            window.removeEventListener('focus', updateCounts)
        }
    }, [])

    const logout = async () => {
        try {
            await logoutUser()
        } catch {
            // Token cleanup is sufficient on client side.
        }
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        setUser(null)
        window.dispatchEvent(new Event('user-updated'))
        navigate('/login')
    }
    const [showSearch, setShowSearch] = useState(false)
    const [searchValue, setSearchValue] = useState('')

    const openSearch = () => { setShowSearch(true); setTimeout(() => { const el = document.getElementById('nav-search-input-desktop'); if (el) el.focus(); }, 150) }
    const handleSearchClick = () => {
        if (typeof window !== 'undefined' && window.innerWidth < 640) {
            setShowMobileSearch((prev) => !prev)
            setTimeout(() => { const el = document.getElementById('nav-search-input-mobile'); if (el) el.focus(); }, 150)
        } else {
            if (!showSearch) openSearch(); else setShowSearch(false)
        }
    }
    const submitSearch = (e) => {
        e.preventDefault()
        setShowSearch(false)
        setShowMobileSearch(false)
        setOpen(false)
        const q = (searchValue || '').trim()
        if (q) navigate(`/product?q=${encodeURIComponent(q)}`)
        else navigate('/product')
    }

    const navClass = ({ isActive }) =>
        `rounded-full px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white text-slate-900' : 'text-white/90 hover:bg-white/20'}`

    return (
        <nav className="sticky top-0 z-50 border-b border-white/20 bg-slate-950/90 backdrop-blur">
            <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
                <div className="relative flex h-16 items-center justify-between">

                    {/* Mobile menu button */}
                    <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
                        <button
                            onClick={() => {
                                setOpen(!open)
                                setShowMobileSearch(false)
                            }}
                            type="button"
                            className="inline-flex items-center justify-center rounded-md p-2 text-white"
                        >
                            {!open ? (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6">
                                    <path d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            ) : (
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-6 w-6">
                                    <path d="M6 18 18 6M6 6l12 12" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            )}
                        </button>
                    </div>

                    {/* Logo */}
                    <div className="hidden sm:block">
                        <img src="/Logo.png" alt="Logo" className="h-11 w-auto" />
                    </div>

                    {/* Desktop menu */}
                    <div className="hidden sm:block">
                        <div className="flex space-x-4">
                            <NavLink to="/" className={navClass}>Home</NavLink>
                            <NavLink to="/product" className={navClass}>Products</NavLink>
                            <NavLink to="/orders" className={navClass}>Orders</NavLink>
                            <NavLink to="/contact" className={navClass}>Contact</NavLink>
                            <NavLink to="/about" className={navClass}>About</NavLink>
                        </div>
                    </div>

                    {/* Cart / Fav / Profile / Search */}
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:ml-6 sm:pr-0 space-x-3 text-white">
                        <div className="flex items-center">
                            <button onClick={handleSearchClick} className="flex items-center px-1">
                                <FiSearch size={20} />
                            </button>
                            <form onSubmit={submitSearch} className={`ml-2 items-center transition-all duration-300 ease-in-out ${showSearch ? 'w-64 opacity-100' : 'w-0 opacity-0'} overflow-hidden hidden sm:flex`}>
                                <input id="nav-search-input-desktop" value={searchValue} onChange={e => setSearchValue(e.target.value)} placeholder="Search anime tee" className="text-white border border-white/30 bg-white/10 p-1.5 w-full rounded-full m-1" />
                            </form>
                        </div>
                        <Link to="/favorites" className="flex items-center rounded-full px-1 py-1 hover:bg-white/15">
                            <CiHeart size={20} color='white' className='mr-1' />
                            <span className="text-sm">{favCount}</span>
                        </Link>
                        <Link to="/cart" className="flex items-center rounded-full px-1 py-1 hover:bg-white/15">
                            <FaCartShopping size={20} color="white" className='mr-1' />
                            <span className="text-sm">{cartCount}</span>
                        </Link>
                        <div className="flex items-center">
                            <CgProfile size={20} color='white' className='mr-1' />
                            {user ? (
                                <div className="flex items-center gap-2">
                                    <span className="text-sm">{user.firstName || user.username || 'User'}</span>
                                    <button onClick={logout} className="text-xs"><AiOutlineLogout size={20} color='white' /></button>
                                </div>
                            ) : (
                                <Link to="/login" className="text-sm">Login</Link>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {showMobileSearch && (
                <div className="sm:hidden px-4 pb-3">
                    <form onSubmit={submitSearch} className="flex">
                        <input
                            id="nav-search-input-mobile"
                            placeholder="Search anime tee"
                            value={searchValue}
                            onChange={e => setSearchValue(e.target.value)}
                            className="w-full rounded-full border border-white/30 bg-white/10 p-2 text-white placeholder:text-white/70"
                        />
                    </form>
                </div>
            )}

            {/* Mobile menu */}
            {open && (
                <div className="sm:hidden px-2 pt-2 pb-3 space-y-1">
                    <Link to="/" className="block rounded-md px-3 py-2 text-base font-medium text-white hover:bg-white/10">Home</Link>
                    <Link to="/product" className="block rounded-md px-3 py-2 text-base font-medium text-white hover:bg-white/10">Products</Link>
                    <Link to="/orders" className="block rounded-md px-3 py-2 text-base font-medium text-white hover:bg-white/10">My Orders</Link>
                    <Link to="/about" className="block rounded-md px-3 py-2 text-base font-medium text-white hover:bg-white/10">About</Link>
                    <Link to="/contact" className="block rounded-md px-3 py-2 text-base font-medium text-white hover:bg-white/10">Contact</Link>
                </div>
            )}

        </nav>
    )
}

export default Navbar
