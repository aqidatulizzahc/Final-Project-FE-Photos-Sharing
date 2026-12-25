import { useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AuthCardLayout } from "@/features/auth/components/AuthCardLayout"
import { FormField } from "@/features/auth/components/FormField"
import { PasswordInput } from "@/features/auth/components/PasswordInput"
import { getLoginErrorMessage } from "@/features/auth/hooks/authErrorMessage"
import { useAuth } from "@/features/auth/hooks/useAuth"
import { validateEmail } from "@/lib/validators"

function getSafeRedirectPath(state) {
  const pathname = state?.from?.pathname
  if (typeof pathname !== "string" || !pathname.startsWith("/")) return "/"
  if (pathname === "/login" || pathname === "/register") return "/"
  return pathname
}

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login, authNotice, clearAuthNotice } = useAuth()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  const registeredMessage = location.state?.registeredMessage
  const bannerNotice = submitError ? "" : authNotice

  async function handleSubmit(event) {
    event.preventDefault()
    clearAuthNotice()
    setSubmitError("")

    const nextErrors = {}
    const emailError = validateEmail(email)
    if (emailError) nextErrors.email = emailError
    if (!password) nextErrors.password = "Password wajib diisi."

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setIsSubmitting(true)
    try {
      await login({ email, password })
      navigate(getSafeRedirectPath(location.state), { replace: true })
    } catch (error) {
      setSubmitError(getLoginErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCardLayout
      title="Masuk"
      description="Bagikan dan temukan foto makanan favoritmu."
      footer={
        <p className="text-sm text-muted-foreground">
          Belum punya akun?{" "}
          <Link
            to="/register"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Daftar
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {registeredMessage && !submitError ? (
          <div
            role="status"
            className="rounded-control border border-border bg-secondary px-3.5 py-2.5 text-sm font-medium text-foreground"
          >
            {registeredMessage}
          </div>
        ) : null}

        {bannerNotice ? (
          <div
            role="alert"
            className="rounded-control border border-primary/25 bg-primary/10 px-3.5 py-2.5 text-sm font-medium text-primary"
          >
            {bannerNotice}
          </div>
        ) : null}

        {submitError ? (
          <div
            role="alert"
            className="rounded-control border border-primary/25 bg-primary/10 px-3.5 py-2.5 text-sm font-medium text-primary"
          >
            {submitError}
          </div>
        ) : null}

        <FormField id="login-email" label="Email" error={errors.email}>
          <Input
            type="email"
            name="email"
            autoComplete="email"
            placeholder="nama@contoh.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              if (errors.email) setErrors((prev) => ({ ...prev, email: null }))
            }}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField id="login-password" label="Password" error={errors.password}>
          <PasswordInput
            name="password"
            autoComplete="current-password"
            placeholder="Masukkan password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value)
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: null }))
              }
            }}
            disabled={isSubmitting}
          />
        </FormField>

        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? "Memproses..." : "Login"}
        </Button>
      </form>
    </AuthCardLayout>
  )
}
