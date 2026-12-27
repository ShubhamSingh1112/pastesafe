const EXAMPLE_API_KEY = ["sk", "test", "4eC39HqLyjWDarjtT1zdp7dc"].join("_");
const EXAMPLE_JWT = [
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
  "eyJzdWIiOiIxMjMifQ",
  "dGVzdHNpZ25hdHVyZQ",
].join(".");
const EXAMPLE_AWS_KEY = ["AKIA", "IOSFODNN7EXAMPLE"].join("");
const EXAMPLE_GIT_TOKEN = ["ghp", "abcdefghijklmnopqrstuvwxyz1234567890"].join("_");

export const EXAMPLE_TEXT = `Support follow-up

User: ada@example.com
Phone: +1 415 555 2671
Host: 192.168.10.24
IPv6: 2001:db8:85a3::8a2e:370:7334

API_KEY=${EXAMPLE_API_KEY}
password="correct-horse-battery"
Authorization: Bearer ${EXAMPLE_JWT}

AWS_ACCESS_KEY_ID=${EXAMPLE_AWS_KEY}
GITHUB_TOKEN=${EXAMPLE_GIT_TOKEN}
customer_id=cust_9f3a21b884
order_id=ord_7788123456

Card: 4111 1111 1111 1111
DB=postgres://reports:super-secret@db.internal:5432/app
Callback=https://api.example.com/callback?token=abc_session_value&ok=1
`;
