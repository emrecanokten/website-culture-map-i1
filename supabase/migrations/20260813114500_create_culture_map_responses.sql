-- Anonymous Culture Map self-assessment (Module 3.1).
-- Insert-only for anon/authenticated. No public SELECT.

CREATE TABLE public.culture_map_responses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  nationality text NOT NULL,
  communicating smallint NOT NULL CHECK (communicating BETWEEN 1 AND 5),
  evaluating smallint NOT NULL CHECK (evaluating BETWEEN 1 AND 5),
  persuading smallint NOT NULL CHECK (persuading BETWEEN 1 AND 5),
  "leading" smallint NOT NULL CHECK ("leading" BETWEEN 1 AND 5),
  deciding smallint NOT NULL CHECK (deciding BETWEEN 1 AND 5),
  trusting smallint NOT NULL CHECK (trusting BETWEEN 1 AND 5),
  disagreeing smallint NOT NULL CHECK (disagreeing BETWEEN 1 AND 5),
  scheduling smallint NOT NULL CHECK (scheduling BETWEEN 1 AND 5)
);

COMMENT ON TABLE public.culture_map_responses IS
  'Anonymous Culture Map self-assessment scores (1–5 per scale).';

ALTER TABLE public.culture_map_responses ENABLE ROW LEVEL SECURITY;

CREATE POLICY culture_map_responses_insert_anon_authenticated
  ON public.culture_map_responses
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

REVOKE ALL ON TABLE public.culture_map_responses FROM PUBLIC;
REVOKE ALL ON TABLE public.culture_map_responses FROM anon, authenticated;
GRANT INSERT ON TABLE public.culture_map_responses TO anon, authenticated;
GRANT ALL ON TABLE public.culture_map_responses TO postgres, service_role;
