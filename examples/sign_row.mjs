import { Parser } from "htmlparser2";

function events(data, step) {
    const ev = [];
    let buf = "";
    function flush() {
        if (buf) {
            ev.push(`T:${JSON.stringify(buf)}`);
            buf = "";
        }
    }
    const handler = {
        onparserinit() {},
        onreset() {},
        onend() {},
        onerror() {
            flush();
            ev.push("E");
        },
        onclosetag(name, implied) {
            flush();
            ev.push(`C:${name}${implied ? "*" : ""}`);
        },
        onopentagname(name) {
            flush();
            ev.push(`O:${name}`);
        },
        onattribute(name, value) {
            ev.push(`A:${name}=${JSON.stringify(value)}`);
        },
        onopentag() {},
        ontext(text) {
            buf += text;
        },
        oncomment() {},
        oncdatastart() {},
        oncdataend() {},
        oncommentend() {},
        onprocessinginstruction() {},
    };
    const parser = new Parser(handler, { decodeEntities: true });
    if (!step) parser.end(data);
    else {
        for (let i = 0; i < data.length; i += step) parser.write(data.slice(i, i + step));
        parser.end();
    }
    flush();
    return ev.join(" ");
}

const samples = [
    ["text", "a&score;b&amp;c"],
    ["attr", '<p data="a&score;b&amp;c">z</p>'],
    ["script", "<script>a&score;b&amp;c</script>"],
    ["title", "<title>a&score;b&amp;c</title>"],
    ["half", "a&scor"],
    ["num", "a&#50;b"],
    ["scar", "a&scaron;b"],
    ["mix", "a&scorx&score;y"],
];

for (const [name, data] of samples) {
    const page = events(data, 0);
    const char = events(data, 1) === page ? 1 : 0;
    const block = events(data, 3) === page ? 1 : 0;
    console.log(name, "page", page, "char", char, "block", block);
}
