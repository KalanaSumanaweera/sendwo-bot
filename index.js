const express = require('express');
const axios = require('axios');
const app = express();
app.use(express.json());

const SENDWO_KEY = process.env.SENDWO_KEY;
const PHONE_ID = process.env.PHONE_ID;
const DEEPSEEK_KEY = process.env.DEEPSEEK_KEY;

app.post('/webhook', async (req, res) => {
  const from = req.body.from || req.body.phone || '';
  const msg = req.body.message || req.body.text || '';
  if (!from ||!msg) return res.sendStatus(200);

  // Call DeepSeek
  const ai = await axios.post('https://api.deepseek.com/v1/chat/completions', {
    model: 'deepseek-chat',
    messages: [
      { role: 'system', content: 'You are WhatsApp AI for Sri Lanka tech agency. Services: websites (45k+), e-commerce (120k+), CRMs, WhatsApp bots (75k+). Ask: need, budget, timeline. Reply in user language, max 2 lines.' },
      { role: 'user', content: msg }
    ]
  }, { headers: { Authorization: `Bearer ${DEEPSEEK_KEY}` }});

  const reply = ai.data.choices[0].message.content;

  // Send back via Sendwo
  await axios.post('https://bot.sendwo.com/api/v1/whatsapp/send', {
    apiToken: SENDWO_KEY,
    phone_number_id: PHONE_ID,
    phone_number: from,
    message: reply
  });

  res.sendStatus(200);
});

app.get('/', (req,res)=>res.send('Bot alive'));
const port = process.env.PORT || 3000;
app.listen(port, ()=>console.log('running'));
