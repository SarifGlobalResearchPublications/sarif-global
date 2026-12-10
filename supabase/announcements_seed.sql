-- ============================================================================
-- Sample announcements (demo content). Titles start with "SAMPLE –" and ids
-- with 00000000-0000-4000-8000-0000000004, so they are easy to find and delete:
--   DELETE FROM public.announcements
--   WHERE id::text LIKE '00000000-0000-4000-8000-0000000004%';
-- Safe to re-run.
-- ============================================================================
INSERT INTO public.announcements
  (id, slug, title, summary, body, image_url, image_alt, badge_label, badge_color,
   show_new_badge, new_badge_days, link_url, link_label, is_pinned, is_published, published_at)
VALUES
  ('00000000-0000-4000-8000-000000000401', 'sample-international-webinar-research-methodology',
   'SAMPLE – International Webinar on Research Methodology & Scientific Writing',
   'A two-day online webinar for research scholars and faculty on designing studies, writing manuscripts and choosing the right journal.',
   E'SARIF invites research scholars, faculty members and postgraduate students to a two-day international webinar on research methodology and scientific writing.\n\nSessions cover research design, literature review, data presentation, manuscript structure and journal selection, followed by a live Q&A with subject experts.\n\nParticipation is free for SARIF members. E-certificates will be issued to all registered participants who attend both days.',
   '/images/about/Scientific_Writing.png', 'Scientific writing webinar', 'Event', 'blue',
   TRUE, 10, '/contact', 'Register Now', TRUE, TRUE, NOW() - INTERVAL '1 day'),

  ('00000000-0000-4000-8000-000000000402', 'sample-call-for-papers-multidisciplinary-journal',
   'SAMPLE – Call for Papers: SARIF Multidisciplinary Research Journal, Vol. 3',
   'Original research articles, reviews and short communications are invited across all disciplines for the upcoming volume.',
   E'Manuscripts are invited for Volume 3 of the SARIF Multidisciplinary Research Journal.\n\nWe welcome original research articles, review papers and short communications in life sciences, engineering, social sciences, management and humanities. All submissions go through double-blind peer review.\n\nPlease follow the author guidelines and send your manuscript before the submission deadline.',
   '/images/about/research_support.png', 'Call for papers', 'Deadline', 'red',
   TRUE, 7, NULL, NULL, FALSE, TRUE, NOW() - INTERVAL '2 days'),

  ('00000000-0000-4000-8000-000000000403', 'sample-membership-applications-open-2027',
   'SAMPLE – Membership Applications Open for 2027',
   'Join SARIF as a student, scholar or institutional member and get access to workshops, mentoring and publication support.',
   E'Applications for SARIF membership for the year 2027 are now open.\n\nMembers receive priority access to workshops and webinars, research mentoring, publication guidance and discounts on SARIF programmes.\n\nVisit the Membership page to choose a category and apply online.',
   '/images/become_member_bg.png', 'SARIF membership', 'Admission', 'green',
   TRUE, 7, '/membership', 'Apply Now', FALSE, TRUE, NOW() - INTERVAL '4 days'),

  ('00000000-0000-4000-8000-000000000404', 'sample-workshop-patent-filing-ipr',
   'SAMPLE – Workshop on Patent Filing & Intellectual Property Rights',
   'A hands-on workshop on patent searching, drafting and filing, design registration and copyright for researchers.',
   E'This hands-on workshop introduces researchers to the basics of intellectual property rights.\n\nTopics include prior-art searching, drafting a patent specification, the filing process in India, design registration and copyright protection for academic work.\n\nSeats are limited. Early registration is recommended.',
   '/images/about/Intellectual_Property.png', 'IPR workshop', 'Workshop', 'purple',
   TRUE, 7, NULL, NULL, FALSE, TRUE, NOW() - INTERVAL '12 days'),

  ('00000000-0000-4000-8000-000000000405', 'sample-best-research-paper-award-2026-results',
   'SAMPLE – Results Announced: Best Research Paper Award 2026',
   'Congratulations to all winners of the SARIF Best Research Paper Award 2026. The full list of awardees is now available.',
   E'SARIF is pleased to announce the results of the Best Research Paper Award 2026.\n\nWe thank all participants and the review committee for their efforts. Winners will receive their certificates by email within two weeks.',
   NULL, NULL, 'Result', 'gold',
   TRUE, 7, NULL, NULL, FALSE, TRUE, NOW() - INTERVAL '20 days'),

  ('00000000-0000-4000-8000-000000000406', 'sample-office-closed-public-holiday',
   'SAMPLE – Office Closed on Account of Public Holiday',
   'The SARIF office will remain closed for the public holiday. Online services and email support will continue as usual.',
   E'The SARIF office will remain closed on account of the public holiday.\n\nOnline services, email support and submissions will continue as usual. Queries received during the closure will be answered on the next working day.',
   NULL, NULL, 'Notice', 'navy',
   TRUE, 7, NULL, NULL, FALSE, TRUE, NOW() - INTERVAL '30 days'),

  ('00000000-0000-4000-8000-000000000407', 'sample-faculty-development-programme-data-analytics',
   'SAMPLE – Faculty Development Programme on Data Analytics',
   'A one-week FDP on statistical analysis and data visualisation for research, with practical sessions.',
   E'SARIF is organising a one-week Faculty Development Programme on data analytics for research.\n\nThe programme covers descriptive and inferential statistics, data cleaning, visualisation and interpretation of results, with practical sessions every day.',
   '/images/about/Data_Analytics.png', 'Data analytics FDP', 'Event', 'blue',
   TRUE, 7, NULL, NULL, FALSE, TRUE, NOW() - INTERVAL '45 days')
ON CONFLICT (id) DO NOTHING;
