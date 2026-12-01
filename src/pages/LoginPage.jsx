
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'

export default function LoginPage() {
    const navigate = useNavigate()
  const { signIn, signUp } = useAuth()

  const [isSignup, setIsSignup] = useState(false)
  const [displayName, setDisplayName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setError('')

    try {
      if (isSignup) {
        const data = await signUp(displayName, email, password)

        if (data.session) {
          setMessage('Account created successfully. You are signed in.')
        } else {
          setMessage('Account created! Please check your email to verify your account before signing in.')
        }
      } else {
        await signIn(email, password)
        navigate('/buyer/dashboard')
        
      }
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-cream px-5 py-16">
      <div className="w-full max-w-md border border-forest/15 bg-ivory p-7 sm:p-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-charcoal/55 hover:text-forest"
        >
          <ArrowLeft size={15} /> Back home
        </Link>

        <div className="mt-10 flex size-11 items-center justify-center rounded-full bg-forest text-ivory">
          <ShieldCheck size={20} />
        </div>

        <h1 className="mt-7 font-serif text-4xl tracking-tight text-forest">
          {isSignup ? 'Create your account.' : 'Welcome back.'}
        </h1>

        <p className="mt-3 text-sm leading-6 text-charcoal/55">
          {isSignup
            ? 'Join LANDTRUST and explore the property workspace.'
            : 'Sign in to continue to your LANDTRUST account.'}
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {isSignup && (
            <div>
              <label className="mb-2 block text-sm text-charcoal">
                Full name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                className="w-full border border-forest/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-forest"
                placeholder="Enter your name"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm text-charcoal">
              Email address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full border border-forest/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-forest"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-charcoal">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full border border-forest/20 bg-transparent px-4 py-3 text-sm outline-none focus:border-forest"
              placeholder="At least 6 characters"
            />
          </div>

          {error && (
            <p className="border border-red-300 bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {message && (
            <p className="border border-forest/20 bg-forest/5 p-3 text-sm text-forest">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="button button-dark w-full justify-center disabled:opacity-60"
          >
            {loading
              ? 'Please wait...'
              : isSignup
                ? 'Create account'
                : 'Sign in'}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-charcoal/60">
          {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button
            type="button"
            onClick={() => {
              setIsSignup(!isSignup)
              setMessage('')
              setError('')
            }}
            className="font-medium text-forest underline underline-offset-4"
          >
            {isSignup ? 'Sign in' : 'Create account'}
          </button>
        </p>
      </div>
    </section>
  )
}
