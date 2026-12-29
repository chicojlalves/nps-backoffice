// app_metadata só pode ser gravado com a service role, então o usuário não consegue forjar.
export function ehDemo(user) {
  return user?.app_metadata?.demo === true || user?.email === 'demo@vozcx.com.br'
}
