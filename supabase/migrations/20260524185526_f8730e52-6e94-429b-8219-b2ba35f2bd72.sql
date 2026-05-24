
CREATE OR REPLACE FUNCTION public.get_cron_job_runs(_limit int DEFAULT 50)
RETURNS TABLE(
  jobid bigint,
  jobname text,
  schedule text,
  status text,
  return_message text,
  start_time timestamptz,
  end_time timestamptz,
  duration_ms numeric
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, cron
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'super_admin'::app_role) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  RETURN QUERY
  SELECT
    d.jobid,
    j.jobname,
    j.schedule,
    d.status::text,
    d.return_message,
    d.start_time,
    d.end_time,
    EXTRACT(EPOCH FROM (d.end_time - d.start_time)) * 1000 AS duration_ms
  FROM cron.job_run_details d
  JOIN cron.job j ON j.jobid = d.jobid
  WHERE j.jobname IN (
    'process-scheduled-newsletters-5min',
    'send-weekly-newsletter-sun-10am-et',
    'process-email-queue'
  )
  ORDER BY d.start_time DESC
  LIMIT GREATEST(1, LEAST(_limit, 500));
END;
$$;

REVOKE ALL ON FUNCTION public.get_cron_job_runs(int) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_cron_job_runs(int) TO authenticated;
