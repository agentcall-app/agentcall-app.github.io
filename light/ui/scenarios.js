/* AgentCall · call scenarios
 * Plain script (no modules) so the site also works from file://.
 * Shared by the two phone UIs and by the page that drives them.
 */
(function () {
  'use strict';

  var SCENARIOS = [
    {
      id: 'delivery',
      agent: 'Claude',
      incoming: 'Friday delivery costs €180 more. Monday is standard. Which should I confirm?',
      turns: [
        ['ai', 'Friday delivery costs €180 more. Monday is standard. Which should I confirm?'],
        ['human', 'Take Monday.'],
        ['ai', 'Will do. I’ll confirm Monday and update the delivery notes.'],
        ['human', 'Can you still get the price down?'],
        ['ai', 'I’ll ask the courier, but I don’t expect a change.']
      ],
      decision: 'Decision · Monday delivery'
    },
    {
      id: 'refund',
      agent: 'ChatGPT',
      incoming: 'A customer wants a €480 refund. Our policy covers up to €300. What should I do?',
      turns: [
        ['ai', 'A customer wants a €480 refund. Our policy covers up to €300. What should I do?'],
        ['human', 'Approve it.'],
        ['ai', 'Just to be sure: the full €480, or €300 plus a credit for the rest?'],
        ['human', '€300 refund and a €180 credit.'],
        ['ai', 'Understood. I’ll send the email and update the refund log.']
      ],
      decision: 'Decision · €300 refund + €180 credit'
    },
    {
      id: 'release',
      agent: 'Cursor',
      incoming: 'The release is ready, but one last check is still running. Ship now?',
      turns: [
        ['ai', 'The release is ready, but one last check is still running. Ship now, or wait?'],
        ['human', 'Which check is it?'],
        ['ai', 'The payment page test. Everything else has passed.'],
        ['human', 'Wait. Call me when it finishes.'],
        ['ai', 'Understood. I’ll hold the release and call you in about 20 minutes.'],
        ['human', 'Thanks.'],
        ['ai', 'Holding the release. Talk soon.']
      ],
      decision: 'Decision · Hold 20 minutes'
    },
    {
      id: 'deposit',
      agent: 'OpenCode',
      incoming: 'The supplier wants a €2,400 deposit today. Approve the payment?',
      turns: [
        ['ai', 'The supplier wants a 30% deposit today: €2,400. Approve the payment?'],
        ['human', 'Is that in writing?'],
        ['ai', 'Yes. The signed quote is attached to the order.'],
        ['human', 'What if we pay tomorrow?'],
        ['ai', 'They’ll offer the stock to another buyer after 6 p.m. today.'],
        ['human', 'Pay it now.'],
        ['ai', 'Paid. The receipt is saved to the order.']
      ],
      decision: 'Decision · €2,400 deposit paid'
    }
  ];

  window.AGENTCALL_SCENARIOS = SCENARIOS;

  // Conversation history of the thread panel before the ongoing screen opens.
  window.AGENTCALL_THREAD_SEEDS = {
    delivery: [
      { speaker: 'ai', text: 'The courier confirmed Friday morning.', at: 0 },
      { speaker: 'human', text: 'What does Friday cost?', at: 11 },
      { speaker: 'ai', text: '€180 more than the standard Monday slot.', at: 19 },
      { speaker: 'human', text: 'Is Monday still open?', at: 33 },
      { speaker: 'ai', text: 'Yes. Monday is the standard delivery day.', at: 41 },
      { speaker: 'human', text: 'Give me a second to check the event.', at: 56 }
    ],
    refund: [
      { speaker: 'ai', text: 'A customer asked for a refund on order #1042.', at: 0 },
      { speaker: 'human', text: 'How much did they pay?', at: 11 },
      { speaker: 'ai', text: '€480. The policy covers up to €300.', at: 19 },
      { speaker: 'human', text: 'What reason did they give?', at: 33 },
      { speaker: 'ai', text: 'The item arrived two days late.', at: 41 },
      { speaker: 'human', text: 'Check what the policy allows.', at: 56 }
    ]
  };

  // One timing formula, used by the phone UI and by the page that stages the
  // demo, so both agree on when a call is over.
  window.AGENTCALL_TURN_MS = function (turn) {
    var words = String(turn).trim().split(/\s+/).length;
    return Math.min(3000, Math.max(1600, 1500 + words * 90));
  };

  window.AGENTCALL_GAP_MS = 260;

  window.AGENTCALL_CALL_MS = function (scenario) {
    if (!scenario || !scenario.turns) return 0;
    var total = 0;
    for (var i = 0; i < scenario.turns.length; i++) {
      total += window.AGENTCALL_TURN_MS(scenario.turns[i][1]);
      if (i < scenario.turns.length - 1) total += window.AGENTCALL_GAP_MS;
    }
    return total;
  };

  window.AGENTCALL_SCENARIO = function (id) {
    for (var i = 0; i < SCENARIOS.length; i++) {
      if (SCENARIOS[i].id === id) return SCENARIOS[i];
    }
    return null;
  };
})();
