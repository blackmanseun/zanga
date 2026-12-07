// Turns a ScoreApp QUIZ_FINISHED webhook into the values for one Odoo lead.
// Stage boundaries, pillar names and lead tiers follow the Talent Confidence
// Scorecard quiz spec.

const STAGES = [
  { max: 25, name: 'Exposed' },
  { max: 50, name: 'Reactive' },
  { max: 75, name: 'Developing' },
  { max: 100, name: 'Evidence-Led' },
];

// The five profiling questions are found by their wording, so reordering the
// quiz in ScoreApp doesn't break anything. Keep these in step with the quiz.
const PROFILE_QUESTIONS = {
  role: /describes your role/i,
  size: /how many people/i,
  sector: /which sector/i,
  country: /which country/i,
  moment: /happening in your organi[sz]ation/i,
};

const MOMENTS = [
  { match: /headcount is growing/i, label: 'Growing fast' },
  { match: /leadership bench/i, label: 'Building the bench' },
  { match: /senior leader is leaving/i, label: 'Leader leaving' },
  { match: /attrition or morale/i, label: 'Attrition' },
  { match: /lender, regulator, board or buyer/i, label: 'Outside pressure' },
  { match: /hiring at volume/i, label: 'Hiring at volume' },
];

const ORGANISATION_QUESTION = /organi[sz]ation|company/i;

export function stageFor(percent) {
  const p = Math.round(Number(percent));
  if (!Number.isFinite(p)) return null;
  for (const s of STAGES) if (p <= s.max) return s.name;
  return STAGES[STAGES.length - 1].name;
}

function answerText(question) {
  return (question?.answers || [])
    .map((a) => (a && a.answer != null ? String(a.answer).trim() : ''))
    .filter(Boolean)
    .join(', ');
}

function findAnswer(questions, pattern) {
  const q = (questions || []).find((item) => pattern.test(String(item?.question || '')));
  return q ? answerText(q) : '';
}

export function momentLabel(answer) {
  if (!answer) return null;
  const m = MOMENTS.find((item) => item.match.test(answer));
  return m ? m.label : null;
}

// Hot / Warm / Nurture, as defined in the quiz spec's lead routing table.
// Matches either the visible answer wording or the lead form option values
// (DECISION_MAKER, LARGE, URGENT, ADVISER, NONE...), in case ScoreApp sends those.
export function leadTier({ role = '', size = '', moment = '' }) {
  const bigOrg = /200 to 499|500 to 1,?999|2,?000 or more|\bLARGE\b/i.test(size);
  const decisionMaker = /head of hr|ceo|executive|\bDECISION_MAKER\b/i.test(role);
  if (/senior leader is leaving|\bURGENT\b/i.test(moment)) return 'Hot';
  if (bigOrg && decisionMaker) return 'Hot';
  if (/consultant|adviser|advisor|\bADVISER\b/i.test(role) || /none of these|^\s*NONE\s*$/i.test(moment)) return 'Nurture';
  return 'Warm';
}

const PRIORITY = { Hot: '3', Warm: '2', Nurture: '1' };

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeUrl(value) {
  const s = String(value || '').trim();
  return /^https:\/\//i.test(s) ? s : '';
}

// Events that can carry a lead. With the lead form after the questions, the
// person's details may arrive on QUIZ_FINISHED or only on the lead form events,
// so all three are handled and merged into one Odoo lead per ScoreApp result.
export const LEAD_EVENTS = ['QUIZ_FINISHED', 'LEAD_SIGNED_UP', 'LEAD_DETAILS_UPDATED'];

export function buildLead(payload, cfg = {}) {
  const event = payload?.event_name;
  if (!LEAD_EVENTS.includes(event)) {
    return { skip: `Ignored event ${event || '(none)'}` };
  }
  const d = payload.data || {};
  const scoreappId = String(d.id || '').trim();
  const email = String(d.email || '').trim();
  if (!scoreappId) return { skip: 'Payload has no result id' };
  if (!email) return { skip: 'Payload has no email address' };

  const firstName = String(d.first_name || '').trim();
  const lastName = String(d.last_name || '').trim();
  const fullName = [firstName, lastName].filter(Boolean).join(' ');
  const organisation =
    findAnswer(d.lead_form_questions, ORGANISATION_QUESTION) ||
    String(d.organisation || d.organization || '').trim();

  // Profiling questions may live on the lead form or in the quiz; check both.
  const profile = {};
  for (const [key, pattern] of Object.entries(PROFILE_QUESTIONS)) {
    profile[key] = findAnswer(d.lead_form_questions, pattern) || findAnswer(d.quiz_questions, pattern);
  }

  const percent = d.total_score?.percent;
  const pct = Number.isFinite(Number(percent)) ? Math.round(Number(percent)) : null;
  const stage = pct === null ? null : stageFor(pct);
  const pillars = (d.category_scores || [])
    .map((c) => ({ name: String(c?.category?.title || '').trim(), percent: Math.round(Number(c?.percent)) }))
    .filter((c) => c.name && Number.isFinite(c.percent))
    .sort((a, b) => b.percent - a.percent);
  const weakest = String(d.lowest_category?.title || '').trim() || (pillars.length ? pillars[pillars.length - 1].name : '');
  const moment = momentLabel(profile.moment);
  const tier = leadTier(profile);

  const who = organisation || fullName || email;
  const scorePart = pct === null ? '' : ` (${stage}, ${pct}%)`;
  const name = `Scorecard: ${who}${scorePart}`;

  const tags = ['Talent Confidence Scorecard', `Lead: ${tier}`];
  if (stage) tags.push(`Stage: ${stage}`);
  if (weakest) tags.push(`Gap: ${weakest}`);
  if (moment) tags.push(`Moment: ${moment}`);

  const rows = (pairs) =>
    pairs
      .filter(([, v]) => v !== '' && v !== null && v !== undefined)
      .map(([k, v]) => `<li><strong>${escapeHtml(k)}:</strong> ${escapeHtml(v)}</li>`)
      .join('');

  const pillarRows = pillars
    .map((p) => `<li>${escapeHtml(p.name)}: ${p.percent}%${p.name === weakest ? ' (weakest)' : ''}</li>`)
    .join('');

  const answerRows = (d.quiz_questions || [])
    .map((q) => `<li>${escapeHtml(q?.question)}<br>${escapeHtml(answerText(q) || '(no answer)')}</li>`)
    .join('');

  const resultUrl = safeUrl(d.result_url);
  const reportUrl = safeUrl(d.report);
  const links = [
    resultUrl ? `<a href="${escapeHtml(resultUrl)}">View results page</a>` : '',
    reportUrl ? `<a href="${escapeHtml(reportUrl)}">Download PDF report</a>` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const description = [
    '<h3>Talent Confidence Scorecard</h3>',
    `<ul>${rows([
      ['Overall score', pct === null ? '' : `${pct}%`],
      ['Stage', stage || ''],
      ['Weakest pillar', weakest],
      ['Lead tier', tier],
      ['Moment', profile.moment],
    ])}</ul>`,
    pillarRows ? `<p><strong>Pillar scores</strong></p><ul>${pillarRows}</ul>` : '',
    `<p><strong>Profile</strong></p><ul>${rows([
      ['Role', profile.role],
      ['Organisation size', profile.size],
      ['Sector', profile.sector],
      ['Country', profile.country],
    ])}</ul>`,
    links ? `<p>${links}</p>` : '',
    answerRows ? `<p><strong>All answers</strong></p><ol>${answerRows}</ol>` : '',
    `<p>Completed: ${escapeHtml(d.finished_at || '')}<br>ScoreApp result ID: ${escapeHtml(scoreappId)}</p>`,
  ].join('');

  const vals = {
    name,
    email_from: email,
    contact_name: fullName || false,
    partner_name: organisation || false,
    description,
    priority: PRIORITY[tier],
  };
  if (cfg.teamId) vals.team_id = cfg.teamId;
  if (cfg.salespersonId) vals.user_id = cfg.salespersonId;
  if (cfg.leadType) vals.type = cfg.leadType;

  // "complete" = this payload carries the scores. A payload without them can
  // still create a lead, but must never overwrite a lead that already has them.
  const complete = pct !== null;
  return { scoreappId, vals, tags, complete, event, summary: { who, stage, pct, weakest, tier, moment } };
}
