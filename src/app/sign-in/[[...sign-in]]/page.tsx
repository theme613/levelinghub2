import { SignIn } from '@clerk/nextjs'

export default function SignInPage() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>🎰</div>
          <h1 style={{ fontSize: 28, fontWeight: 500, color: '#1D1D1F', letterSpacing: '-0.5px' }}>
            Welcome Back
          </h1>
          <p style={{ color: '#6E6E73', marginTop: 8 }}>Sign in to continue rolling</p>
        </div>
        <SignIn />
      </div>
    </div>
  )
}
