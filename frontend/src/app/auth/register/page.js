'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Input from '@/components/Input';
import Button from '@/components/Button';
import StyledLink from '@/components/Link';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    
    const newErrors = {};
    if (!formData.email) newErrors.email = 'Email requis';
    if (!formData.password) newErrors.password = 'Mot de passe requis';
    if (formData.password && formData.password.length < 8) {
      newErrors.password = 'Le mot de passe doit avoir au moins 8 caractères';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        router.push('/dashboard');
      } else {
        const data = await response.json();
        setApiError(data.error || 'Erreur lors de l\'inscription');
      }
    } catch (error) {
      setApiError('Erreur lors de l\'inscription');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-white">
      {/* Left side - Form */}
      <div className="w-1/2 bg-[#F9FAFB] flex flex-col justify-center items-center px-[140px] py-[55px]">
        <div className="w-full max-w-[282px] flex flex-col gap-[120px]">
          {/* Logo */}
          <div>
            <Image src="/logo_primary.svg" alt="Abricot" width={140} height={25} />
          </div>

          {/* Form Container */}
          <div className="flex flex-col gap-[30px]">
            {/* Title */}
            <h1 className="text-[40px] leading-[55px] font-manrope font-bold text-[#D3590B] text-center">
              Inscription
            </h1>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col gap-[21px]">
              {/* Inputs Container */}
              <div className="flex flex-col gap-[29px]">

                <Input
                  label="Email"
                  type="email"
                  name="email"
                  placeholder="votre@email.com"
                  value={formData.email}
                  onChange={handleChange}
                  error={errors.email}
                  required
                  className="w-[282px]"
                />

                <Input
                  label="Mot de passe"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  error={errors.password}
                  required
                  className="w-[282px]"
                />
              </div>

              {/* Error message */}
              {apiError && (
                <p className="text-[12px] text-red-500 text-center">{apiError}</p>
              )}

              {/* Button */}
              <Button
                type="submit"
                disabled={loading}
                className="w-[217px] mx-auto mt-[8px]"
              >
                {loading ? 'Inscription...' : 'S\'inscrire'}
              </Button>
            </form>

            {/* Sign in link */}
            <div className="flex items-center justify-center gap-[10px] text-[14px] leading-[17px] font-inter">
              <span className="text-black">Déjà inscrit ?</span>
              <StyledLink href="/auth/login" variant="default">
                Se connecter
              </StyledLink>
            </div>
          </div>
        </div>
      </div>

      {/* Right side - Background Image */}
      <div
        className="w-1/2 bg-cover bg-center"
        style={{
          backgroundImage:
            'url(/background_register.jpg)',
        }}
      />
    </div>
  );
}
