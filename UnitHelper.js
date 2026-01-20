function round(number, deciamals) {
    var f = 1;
    for (var i = 0; i < deciamals; i++) f += '0';
    f = +f;
    return Math.round(number * f) / f;
}

module.exports = { round };
