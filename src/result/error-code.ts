export class ErrorCode {
    private constructor(
        public readonly name: string,
        public readonly code: number
    ) {}

    // === Common (0–99) ===
    static readonly None = new ErrorCode('None', 0);
    static readonly NotFound = new ErrorCode('NotFound', 1);
    static readonly Null = new ErrorCode('Null', 2);
    static readonly NullValue = new ErrorCode('NullValue', 3);
    static readonly Empty = new ErrorCode('Empty', 4);
    static readonly EmptyValue = new ErrorCode('EmptyValue', 5);
    static readonly Exist = new ErrorCode('Exist', 6);
    static readonly NotExists = new ErrorCode('NotExists', 7);

    // === Validation (100–199) ===
    static readonly Invalid = new ErrorCode('Invalid', 100);
    static readonly InvalidType = new ErrorCode('InvalidType', 101);
    static readonly InvalidValue = new ErrorCode('InvalidValue', 102);
    static readonly InvalidResponse = new ErrorCode('InvalidResponse', 103);
    static readonly InvalidRequest = new ErrorCode('InvalidRequest', 104);

    // === Operation (200–299) ===
    static readonly Create = new ErrorCode('Create', 200);
    static readonly Update = new ErrorCode('Update', 201);
    static readonly Delete = new ErrorCode('Delete', 202);
    static readonly Save = new ErrorCode('Save', 203);

    // === Interaction (300–399) ===
    static readonly Conflict = new ErrorCode('Conflict', 300);
    static readonly Connection = new ErrorCode('Connection', 301);
    static readonly Server = new ErrorCode('Server', 302);
    static readonly BadRequest = new ErrorCode('BadRequest', 303);
    static readonly Unauthorized = new ErrorCode('Unauthorized', 304);

    static custom(name: string, code: number): ErrorCode {
        if(!name?.trim()){
            throw new Error('ErrorCode name cannot be empty');
        }
        if(code < 10_000){
            throw new RangeError('Custom error code must be >= 10000');
        }

        return new ErrorCode(name, code);
    }

    toJSON(): {name: string; code: number} {
        return { name: this.name, code: this.code }
    }
    
    static fromJSON(json: { name: string; code: number }): ErrorCode {
        const known = Object.values(ErrorCode).find(
            (ec) => ec instanceof ErrorCode && ec.code === json.code && ec.name === json.name
        );

        return known ?? new ErrorCode(json.name, json.code);
    }
    
    toString(): string {
        return `${this.code}:${this.name}`;
    }
}