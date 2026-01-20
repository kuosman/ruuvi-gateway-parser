/*
 * Copyright (c) 2021 Ruuvi
 * SPDX-License-Identifier: BSD-3-Clause
 *
 * Licensed under the BSD 3-Clause License. See the LICENSE file in the project root for details.
 *
 * Modified by Marko Kuosmanen, 20.01.2025
 */

function unSign(signed) {
    return signed & 0x80 ? -1 * (signed & 0x7f) : signed;
}

module.exports = {
    parse: (buffer) => {
        return {
            dataFormat: buffer[0],
            humidity: buffer[1] / 2,
            temperature: unSign(buffer[2]),
            pressure: buffer[3] * 256 + buffer[4] + 50000,
            eddystoneId: buffer.length === 7 ? buffer[5] : undefined,
        };
    },
};
