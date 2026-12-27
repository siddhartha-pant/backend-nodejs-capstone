
const natural = require('natural');

// Initialize Natural language processing tools
const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

// Analyze text
function analyzeText(text) {
    if (!text || typeof text !== 'string') {
        return {
            tokens: [],
            stems: []
        };
    }

    const tokens = tokenizer.tokenize(text);

    const stems = tokens.map(token =>
        stemmer.stem(token.toLowerCase())
    );

    return {
        tokens,
        stems
    };
}

module.exports = {
    tokenizer,
    stemmer,
    analyzeText
};
