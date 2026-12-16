# Bilingual content report

Solutions renders the current persisted language when its single request completes. The shared switch uses one delegated listener so late-mounted mobile controls work immediately. Language changes update existing service and project nodes, retaining their identity and animation targets. An open project modal updates its text in place within the same modal shell.

Editable pairs include service and project title, summary and detail, Solutions FAQ question and answer, team role and bio, existing Process title and description slots, and homepage hero headline, highlight, eyebrow and subtitle. Missing Solutions translations fall back to the supplied English value. Existing non-Solutions dictionaries continue to provide approved fallback text where the data model is incomplete. Approved Japanese catalogue copy was copied into D1. No translations were generated.

The tests exercise Japanese switching, persistence through reload, data arrival during a JP switch, and English and Japanese record edits. Hero CTA text, SEO per language, arbitrary story copy and all ancillary service fields do not have full Japanese Admin coverage.
