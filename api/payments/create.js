// Existing payment links can still be verified. New orders are quoted manually.
module.exports = (req,res) => res.status(410).json({error:'Please contact Lumipetals Studio on WhatsApp for a quote.'})
