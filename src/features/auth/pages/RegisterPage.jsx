import { useState } from "react"
import { Link, useNavigate } from "react-router"
import { registerUser } from "@/api/auth"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { AuthCardLayout } from "@/features/auth/components/AuthCardLayout"
import { FormField } from "@/features/auth/components/FormField"
import { PasswordInput } from "@/features/auth/components/PasswordInput"
import { getRegisterErrorMessage } from "@/features/auth/hooks/authErrorMessage"
import {
  validateEmail,
  validateName,
  validatePassword,
  validatePasswordRepeat,
  validatePhoneNumber,
  validateUsername,
  validateWebsite,
} from "@/lib/validators"

const INITIAL_VALUES = {
  name: "",
  username: "",
  email: "",
  password: "",
  passwordRepeat: "",
  phoneNumber: "",
  bio: "",
  website: "",
}

function validateForm(values) {
  const errors = {}
  const nameError = validateName(values.name)
  const usernameError = validateUsername(values.username)
  const emailError = validateEmail(values.email)
  const passwordError = validatePassword(values.password)
  const repeatError = validatePasswordRepeat(
    values.password,
    values.passwordRepeat
  )
  const phoneError = validatePhoneNumber(values.phoneNumber)
  const websiteError = validateWebsite(values.website)

  if (nameError) errors.name = nameError
  if (usernameError) errors.username = usernameError
  if (emailError) errors.email = emailError
  if (passwordError) errors.password = passwordError
  if (repeatError) errors.passwordRepeat = repeatError
  if (phoneError) errors.phoneNumber = phoneError
  if (websiteError) errors.website = websiteError

  return errors
}

export default function RegisterPage() {
  const navigate = useNavigate()
  const [values, setValues] = useState(INITIAL_VALUES)
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)

  function handleChange(field) {
    return (event) => {
      const nextValue = event.target.value
      setValues((prev) => ({ ...prev, [field]: nextValue }))
      if (errors[field]) {
        setErrors((prev) => ({ ...prev, [field]: null }))
      }
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitError("")

    const nextErrors = validateForm(values)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    setIsSubmitting(true)
    try {
      await registerUser(values)
      navigate("/login", {
        replace: true,
        state: { registeredMessage: "Akun berhasil dibuat. Silakan login." },
      })
    } catch (error) {
      if (error.fieldErrors && Object.keys(error.fieldErrors).length > 0) {
        setErrors(error.fieldErrors)
      }
      setSubmitError(getRegisterErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AuthCardLayout
      title="Buat akun"
      description="Mulai berbagi foto makanan bersama komunitas."
      footer={
        <p className="text-sm text-muted-foreground">
          Sudah punya akun?{" "}
          <Link
            to="/login"
            className="font-semibold text-primary underline-offset-4 hover:underline"
          >
            Login
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {submitError ? (
          <div
            role="alert"
            className="rounded-control border border-primary/25 bg-primary/10 px-3.5 py-2.5 text-sm font-medium text-primary"
          >
            {submitError}
          </div>
        ) : null}

        <FormField id="reg-name" label="Nama" error={errors.name}>
          <Input
            name="name"
            autoComplete="name"
            placeholder="Nama lengkap"
            value={values.name}
            onChange={handleChange("name")}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="reg-username"
          label="Username"
          hint="3–20 karakter: huruf kecil, angka, titik, atau garis bawah."
          error={errors.username}
        >
          <Input
            name="username"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            placeholder="contoh_username"
            value={values.username}
            onChange={handleChange("username")}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField id="reg-email" label="Email" error={errors.email}>
          <Input
            type="email"
            name="email"
            autoComplete="email"
            placeholder="nama@contoh.com"
            value={values.email}
            onChange={handleChange("email")}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="reg-password"
          label="Password"
          hint="Minimal 8 karakter."
          error={errors.password}
        >
          <PasswordInput
            name="password"
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            value={values.password}
            onChange={handleChange("password")}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="reg-password-repeat"
          label="Ulangi password"
          error={errors.passwordRepeat}
        >
          <PasswordInput
            name="passwordRepeat"
            autoComplete="new-password"
            placeholder="Ketik ulang password"
            value={values.passwordRepeat}
            onChange={handleChange("passwordRepeat")}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="reg-phone"
          label="Nomor telepon"
          error={errors.phoneNumber}
        >
          <Input
            type="tel"
            name="phoneNumber"
            autoComplete="tel"
            placeholder="08123456789"
            value={values.phoneNumber}
            onChange={handleChange("phoneNumber")}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField id="reg-bio" label="Bio" optional error={errors.bio}>
          <Textarea
            name="bio"
            placeholder="Ceritakan sedikit tentang seleramu"
            value={values.bio}
            onChange={handleChange("bio")}
            disabled={isSubmitting}
          />
        </FormField>

        <FormField
          id="reg-website"
          label="Website"
          optional
          hint="Awali dengan http:// atau https://"
          error={errors.website}
        >
          <Input
            type="url"
            name="website"
            autoComplete="url"
            placeholder="https://contoh.com"
            value={values.website}
            onChange={handleChange("website")}
            disabled={isSubmitting}
          />
        </FormField>

        <Button type="submit" disabled={isSubmitting} className="mt-2 w-full">
          {isSubmitting ? "Mendaftar..." : "Daftar"}
        </Button>
      </form>
    </AuthCardLayout>
  )
}
