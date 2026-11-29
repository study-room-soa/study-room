import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { toast } from 'react-toastify'
import { login } from '../api/users.js'
import { useAuth } from '../auth/context.js'
import AuthLayout from '../components/AuthLayout.jsx'
import Button from '../components/Button.jsx'
import TextField from '../components/TextField.jsx'
import { errorMessage } from '../lib/errors.js'
import { validateLogin } from '../lib/validation.js'

export default function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  async function handleSubmit(event) {
    event.preventDefault()
    setFormError('')

    const validation = validateLogin(form)
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSubmitting(true)
    try {
      const { token } = await login({ email: form.email.trim(), password: form.password })
      signIn(token)
      toast.success('Prijava je uspela.')
      navigate(location.state?.from ?? '/', { replace: true })
    } catch (error) {
      setFormError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Prijava"
      subtitle="Prijavite se in rezervirajte prostor za učenje."
      footer={
        <>
          Še nimate računa?{' '}
          <Link to="/registracija" className="font-semibold text-kombu underline-offset-4 hover:underline">
            Registrirajte se
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {formError && (
          <p role="alert" className="rounded-lg border border-brick/30 bg-brick/5 px-4 py-3 text-sm text-brick">
            {formError}
          </p>
        )}
        <TextField
          label="E-poštni naslov"
          type="email"
          autoComplete="email"
          placeholder="ime.priimek@student.um.si"
          value={form.email}
          onChange={update('email')}
          error={errors.email}
        />
        <TextField
          label="Geslo"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={update('password')}
          error={errors.password}
        />
        <Button type="submit" loading={submitting} className="w-full">
          Prijava
        </Button>
      </form>
    </AuthLayout>
  )
}
