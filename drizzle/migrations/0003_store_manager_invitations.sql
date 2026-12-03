CREATE TABLE public.admin_invitations (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 email text NOT NULL UNIQUE CHECK (email = lower(trim(email))),
 display_name text NOT NULL DEFAULT '',
 invited_by uuid NOT NULL,
 invited_user_id uuid,
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted','revoked')),
 expires_at timestamptz NOT NULL DEFAULT now() + interval '7 days',
 accepted_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.admin_invitations TO authenticated;
GRANT ALL ON public.admin_invitations TO service_role;
ALTER TABLE public.admin_invitations ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_invitations_read ON public.admin_invitations FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE FUNCTION public.accept_admin_invitation() RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE invitation public.admin_invitations;
BEGIN
 SELECT * INTO invitation FROM public.admin_invitations WHERE invited_user_id=auth.uid() AND email=lower(auth.jwt()->>'email') AND status='pending' AND expires_at>now() FOR UPDATE;
 IF NOT FOUND OR coalesce(auth.jwt()->>'email','')='' THEN RAISE EXCEPTION 'No valid manager invitation found'; END IF;
 INSERT INTO public.user_roles(user_id,role) VALUES(auth.uid(),'admin') ON CONFLICT(user_id,role) DO NOTHING;
 UPDATE public.profiles SET display_name=invitation.display_name WHERE id=auth.uid();
 UPDATE public.admin_invitations SET status='accepted',accepted_at=now() WHERE id=invitation.id;
END $$;
REVOKE ALL ON FUNCTION public.accept_admin_invitation() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.accept_admin_invitation() TO authenticated;
