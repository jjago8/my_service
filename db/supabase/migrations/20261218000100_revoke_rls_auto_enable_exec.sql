-- advisor 경고 해소: SECURITY DEFINER 함수를 REST(rpc)로 호출하지 못하게 한다.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
