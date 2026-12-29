import { createClient } from '@/lib/supabase/server'
import { createClient as createServiceClient } from '@/lib/supabase/service'
import { canManageUsers, podeGerenciarUsuario } from '@/lib/permissions'
import { limiteDoPlano } from '@/lib/planos'
import { ehDemo } from '@/lib/demo/usuario'
import { logAction } from '@/lib/audit'

const SEM_PERMISSAO = 'Sem permissão para gerenciar este usuário.'

function erro(mensagem, status) {
  return Response.json({ error: mensagem }, { status })
}

// A service role ignora o RLS: toda ação abaixo precisa passar por podeGerenciarUsuario.
async function getAtor() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user || ehDemo(user)) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, role, company_id, store_id, companies(plan)')
    .eq('id', user.id)
    .single()

  return profile && canManageUsers(profile.role) ? profile : null
}

async function buscarAlvo(admin, id) {
  const { data } = await admin
    .from('profiles')
    .select('id, nome, role, company_id, store_id')
    .eq('id', id)
    .maybeSingle()
  return data
}

async function lojaDaEmpresa(admin, store_id, company_id) {
  if (!store_id) return true
  const { data } = await admin
    .from('stores')
    .select('id')
    .eq('id', store_id)
    .eq('company_id', company_id)
    .maybeSingle()
  return Boolean(data)
}

export async function POST(request) {
  try {
    const ator = await getAtor()
    if (!ator) return erro('Sem permissão.', 403)

    const { nome, email, senha, role, company_id, store_id: loja } = await request.json()
    const store_id = loja || null

    if (!nome || !email || !senha || !role || !company_id) {
      return erro('Campos obrigatórios ausentes.', 400)
    }
    if (!podeGerenciarUsuario(ator, { role, company_id, store_id })) return erro(SEM_PERMISSAO, 403)

    const admin = createServiceClient()
    if (!await lojaDaEmpresa(admin, store_id, company_id)) return erro('Loja inválida para esta empresa.', 400)

    const limite = ator.role === 'admin' ? null : limiteDoPlano(ator.companies?.plan, 'usuarios')
    if (limite !== null) {
      const { count, error } = await admin
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('company_id', company_id)
      if (error) return erro(error.message, 500)
      if (count >= limite) return erro(`Seu plano permite no máximo ${limite} usuários. Faça upgrade para adicionar mais.`, 403)
    }

    const { data: authData, error: authError } = await admin.auth.admin.createUser({
      email,
      password: senha,
      email_confirm: true,
    })
    if (authError) return erro(authError.message, 400)

    const { data: profileData, error: profileError } = await admin
      .from('profiles')
      .insert({ id: authData.user.id, nome, role, company_id, store_id })
      .select('*, companies(nome), stores(nome)')
      .single()

    if (profileError) {
      await admin.auth.admin.deleteUser(authData.user.id)
      return erro('Erro ao criar perfil: ' + profileError.message, 500)
    }

    await logAction({
      company_id,
      user_id: ator.id,
      user_nome: ator.role,
      action: 'CREATE_USER',
      table_name: 'profiles',
      record_id: profileData.id,
      new_data: { nome, email, role, company_id, store_id },
    })

    return Response.json({ usuario: profileData }, { status: 201 })
  } catch (err) {
    return erro(err.message, 500)
  }
}

export async function PUT(request) {
  try {
    const ator = await getAtor()
    if (!ator) return erro('Sem permissão.', 403)

    const { id, nome, role, company_id, store_id: loja } = await request.json()
    const store_id = loja || null

    if (!id || !nome || !role || !company_id) return erro('Campos obrigatórios ausentes.', 400)

    const admin = createServiceClient()
    const alvo = await buscarAlvo(admin, id)

    // Vale para quem o usuário é hoje e para o que ele passaria a ser
    if (!podeGerenciarUsuario(ator, alvo) || !podeGerenciarUsuario(ator, { role, company_id, store_id })) {
      return erro(SEM_PERMISSAO, 403)
    }
    if (!await lojaDaEmpresa(admin, store_id, company_id)) return erro('Loja inválida para esta empresa.', 400)

    const { data, error } = await admin
      .from('profiles')
      .update({ nome, role, company_id, store_id })
      .eq('id', id)
      .select('*, companies(nome), stores(nome)')
      .single()

    if (error) return erro(error.message, 500)

    return Response.json({ usuario: data })
  } catch (err) {
    return erro(err.message, 500)
  }
}

export async function DELETE(request) {
  try {
    const ator = await getAtor()
    if (!ator) return erro('Sem permissão.', 403)

    const { id } = await request.json()
    if (!id) return erro('ID obrigatório.', 400)

    const admin = createServiceClient()
    const alvo = await buscarAlvo(admin, id)
    if (!podeGerenciarUsuario(ator, alvo)) return erro(SEM_PERMISSAO, 403)

    const { error } = await admin.auth.admin.deleteUser(id)
    if (error) return erro(error.message, 500)

    await logAction({
      company_id: alvo.company_id,
      user_id: ator.id,
      user_nome: ator.role,
      action: 'DELETE_USER',
      table_name: 'profiles',
      record_id: id,
      old_data: { nome: alvo.nome, role: alvo.role },
    })

    return Response.json({ ok: true })
  } catch (err) {
    return erro(err.message, 500)
  }
}
