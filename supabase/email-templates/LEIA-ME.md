# Modelos de e-mail do Supabase (AtlasBC)

Cole em Supabase → Authentication → Emails → Templates (modo **Source/HTML**).

| Modelo no Supabase | Arquivo | Assunto (Subject) |
|---|---|---|
| Confirm signup | `1-confirmar-cadastro.html` | `{{ .Token }} é seu código de confirmação do AtlasBC` |
| Reset password | `2-redefinir-senha.html` | `Redefinição de senha do AtlasBC` |
| Change email address | `3-trocar-email.html` | `Confirme seu novo e-mail no AtlasBC` |

Antes: Authentication → Providers → Email → **Email OTP Length = 6** (a tela do site aceita 6 dígitos) e **Email OTP Expiration = 3600** (1 hora, como dizem os e-mails).
