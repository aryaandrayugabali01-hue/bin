import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { APP_HTML } from '../src/ui.js';
import { MOU_TEMPLATE_HTML, MOU_TEMPLATE_CLIENT_SCRIPT } from '../src/mou-template.js';

const backend = await readFile(new URL('../src/index.js', import.meta.url), 'utf8');
const migration = await readFile(new URL('../migrations/0019_mou_investor_fields_signature_image.sql', import.meta.url), 'utf8');

test('MOU preserves the original agreement and lets the recipient complete every required field', () => {
  for (const key of ['DOCUMENT_NUMBER','CREATED_DATE']) {
    assert.ok(MOU_TEMPLATE_HTML.includes('{{' + key + '}}'), 'missing document placeholder: ' + key);
  }
  for (const field of ['investorName','investorPhone','tenor','investorAddress','investmentAmount']) {
    assert.ok(MOU_TEMPLATE_HTML.includes('name="' + field + '"'), 'missing recipient field: ' + field);
  }
  for (const id of ['mouInvestorName','mouInvestorPhone','mouTenor','mouInvestorAddress','mouInvestmentAmount']) {
    assert.ok(MOU_TEMPLATE_HTML.includes('id="' + id + '"'), 'missing recipient field id: ' + id);
  }
  for (const section of ['Pasal I — Maksud dan Tujuan','Pasal VI — Lain-Lain atau Penutup','signaturePad','gold-seal','OFFICIAL</text>']) {
    assert.ok(MOU_TEMPLATE_HTML.includes(section), 'missing original MOU structure: ' + section);
  }
  for (const key of ['investorName','investorPhone','tenor','investorAddress','investmentAmount']) {
    assert.ok(MOU_TEMPLATE_CLIENT_SCRIPT.includes(key), 'signing script does not submit ' + key);
  }
  assert.ok(MOU_TEMPLATE_CLIENT_SCRIPT.includes('JSON.stringify({...memberData,signatureDataUrl})'));
  assert.ok(MOU_TEMPLATE_CLIENT_SCRIPT.includes('/api/public/mous/'));
  assert.ok(MOU_TEMPLATE_CLIENT_SCRIPT.includes("'/sign'"));
});
test('Public MOU recipient fields render with dark teal backgrounds and readable text, including autofill', () => {
  assert.match(MOU_TEMPLATE_HTML, /\.mou-member-field\s*\{[^}]*background-color:\s*#062C30\s*!important/s);
  assert.match(MOU_TEMPLATE_HTML, /\.mou-member-field::placeholder\s*\{[^}]*color:\s*rgba\(201,\s*226,\s*221,\s*0\.72\)/s);
  assert.match(MOU_TEMPLATE_HTML, /\.mou-member-field:-webkit-autofill[\s\S]*?-webkit-box-shadow:\s*0 0 0 1000px #062C30 inset\s*!important/);
  assert.match(MOU_TEMPLATE_HTML, /\.mou-member-field\.identity-value-hero[\s\S]*?background:\s*#062C30\s*!important/);
});

test('MOU persistence retains investor details, signature evidence and Admin review metadata', () => {
  for (const field of ['investor_full_name','investor_phone','investor_address','investment_amount','tenor','signature_data_url','signature_sha256','admin_acknowledged_at']) {
    assert.ok(migration.includes(field), 'missing MOU migration field: ' + field);
  }
  assert.ok(migration.includes('idx_mou_documents_admin_response'));
  assert.ok(backend.includes('INSERT INTO mou_documents(id,user_id,created_by_admin_id'));
});

test('Admin creates a unique blank bearer link without collecting recipient fields or notifying a User', () => {
  const start=backend.indexOf("if (path === '/api/admin/mous' && method === 'POST')");
  const end=backend.indexOf("if (path.startsWith('/api/admin/mous/') && path.endsWith('/acknowledge')",start);
  assert.ok(start>=0&&end>start);
  const route=backend.slice(start,end);
  assert.ok(route.includes("requireRole(user, ['admin'])"));
  assert.ok(route.includes("recipientCompletesFields: true"));
  assert.ok(route.includes("shareUrl: new URL('/mou/' + id, request.url).toString()"));
  assert.ok(route.includes("now, now, now, '', '', '', '', ''"));
  assert.doesNotMatch(route,/body\.investor(Name|Phone|Address)|body\.investmentAmount|body\.tenor/);
  assert.ok(route.includes('INSERT INTO audit_logs'));
  assert.doesNotMatch(route,/INSERT INTO user_notifications|targetId|userId:/);
  assert.ok(backend.includes('const publicMouSign = path.match'));
  assert.ok(backend.includes("WHERE id=? AND status='PENDING_SIGNATURE'"));
  assert.ok(backend.includes("investor_full_name=?,investor_phone=?,investor_address=?,investment_amount=?,tenor=?"));
  assert.ok(backend.includes('MOU_SIGNED_PUBLIC'));
});
test('Public MOU link opens without session and uses the original template structure', () => {
  assert.ok(backend.includes("import { MOU_TEMPLATE_HTML, MOU_TEMPLATE_CLIENT_SCRIPT } from './mou-template.js';"));
  assert.ok(backend.includes('const mouPage = pagePath.match'));
  assert.ok(backend.includes('SELECT id,title,body,status,signature_data_url,signature_name,signed_at,document_number,investor_full_name,investor_phone,investor_address,investment_amount,tenor FROM mou_documents WHERE id=? LIMIT 1'));
  assert.ok(backend.includes("MOU_TEMPLATE_CLIENT_SCRIPT.replace('{{MOU_ID}}'"));
  assert.ok(backend.includes('documentHtml = mouPrepareSigningBody(documentHtml, document);'));
  assert.ok(backend.includes("if (/<\\/body>/i.test(documentHtml))"));
  assert.ok(backend.includes("documentHtml += signingScript;"));
  assert.ok(backend.includes("if (!/<\\/body>/i.test(documentHtml)) documentHtml += '</body>';"));
  assert.ok(backend.includes("if (!/<\\/html>/i.test(documentHtml)) documentHtml += '</html>';"));
  assert.ok(backend.includes("'Referrer-Policy': 'no-referrer'"));
  assert.ok(backend.includes("'X-Robots-Tag': 'noindex, nofollow'"));
});

test('Recipient-supplied MOU values replace blank fields before the signed document is stored', () => {
  assert.ok(backend.includes('function mouPrepareSigningBody(body, document)'));
  assert.ok(backend.includes('function mouFinalizeBody(body, values, previousDocument)'));
  assert.ok(backend.includes('const values = { investorName, investorPhone, investorAddress, investmentAmount, tenor }'));
  assert.ok(backend.includes('const finalBody = mouFinalizeBody(document.body, values, document)'));
  assert.ok(backend.includes("UPDATE mou_documents SET status='SIGNED',body=?,body_sha256=?"));
  assert.ok(backend.includes("signature_name=?,signature_data_url=?"));
});
test('User inbox and legacy notification records never expose MOU messages', () => {
  assert.ok(backend.includes("COALESCE(reference_type,'')<>'MOU'"));
  assert.ok(backend.includes("COALESCE(n.reference_type,'')<>'MOU'"));
  assert.ok(APP_HTML.includes('visibleNotifications=(state.notifications||[]).filter'));
  assert.ok(!APP_HTML.includes('data-notification-mou='));
  assert.ok(!APP_HTML.includes('nx-mou-notification-action'));
});

test('Admin MOU interface creates a blank link while the recipient form collects the five details', () => {
  const formStart=APP_HTML.indexOf('<form id="admin-mou-form"');
  const formEnd=APP_HTML.indexOf('</form>',formStart);
  assert.ok(formStart>=0&&formEnd>formStart);
  const mouForm=APP_HTML.slice(formStart,formEnd);
  assert.ok(!mouForm.includes('name="investorName"'));
  assert.ok(!mouForm.includes('name="investorPhone"'));
  assert.ok(!mouForm.includes('name="investorAddress"'));
  assert.ok(!mouForm.includes('name="investmentAmount"'));
  assert.ok(!mouForm.includes('name="tenor"'));
  assert.ok(mouForm.includes('Review MOU Kosong'));
  assert.ok(APP_HTML.includes('mouShareLinkModalHtml'));
  assert.ok(APP_HTML.includes('Salin Link'));
  assert.ok(APP_HTML.includes("location.origin+'/mou/'+x.id"));
});
test('Admin MOU acknowledgement audits the saved timestamp without an undefined document reference', () => {
  const start = backend.indexOf("if (path.startsWith('/api/admin/mous/') && path.endsWith('/acknowledge') && method === 'POST')");
  const end = backend.indexOf("if (path === '/api/admin/overview' && method === 'GET')", start);
  assert.ok(start >= 0 && end > start, 'Admin MOU acknowledgement route must exist');
  const route = backend.slice(start, end);
  assert.ok(route.includes("UPDATE mou_documents SET admin_acknowledged_at=?,updated_at=?"));
  assert.ok(route.includes("adminAcknowledgedAt: now"));
  assert.ok(route.includes("MOU_ADMIN_ACKNOWLEDGED"));
  assert.doesNotMatch(route, /document\.document_number/, 'audit must not reference an undefined document variable');
});