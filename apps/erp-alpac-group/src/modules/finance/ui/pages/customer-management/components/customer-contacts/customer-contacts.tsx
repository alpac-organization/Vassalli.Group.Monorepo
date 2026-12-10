import { Button, InputText, RadioButton } from "@alpac/design-system";
import { Mail, Phone, Plus, Trash2, UserRound } from "lucide-react";
import type {
  CustomerContactDto,
  CustomerContactInput,
} from "@app/modules/finance/ui/pages/customer-management/customer-management.types";

const inputCls = "w-full! rounded-md! text-[13px]! bg-white! dark:bg-[#2a2f38]! border-slate-200! dark:border-neutral-600!";
const labelCls = "text-slate-500! dark:text-slate-400! text-[11px]!";
const sectionTitleCls = "m-0! text-[13px]! font-semibold! uppercase tracking-wide text-slate-500 dark:text-slate-300";

const createContactId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `contact-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const contactItemCls =
  "rounded-xl border border-slate-200 bg-white p-3 dark:border-neutral-700 dark:bg-[#2a2f38]/40";

export const createEmptyContact = (isPrimary: boolean): CustomerContactInput => ({
  contact_id: createContactId(),
  name: "",
  position: "",
  is_primary: isPrimary,
  phones: [{ number: "", label: "" }],
  emails: [{ email: "", label: "" }],
});

export const toContactInputs = (
  contacts?: CustomerContactDto[] | null,
): CustomerContactInput[] =>
  (contacts ?? []).map((contact) => ({
    contact_id: contact.contact_id,
    name: contact.name ?? "",
    position: contact.position ?? "",
    is_primary: Boolean(contact.is_primary),
    phones: (contact.phones ?? []).map((phone) => ({
      number: phone.number ?? "",
      label: phone.label ?? "",
    })),
    emails: (contact.emails ?? []).map((email) => ({
      email: email.email ?? "",
      label: email.label ?? "",
    })),
  }));

const cleanPhones = (contact: CustomerContactInput) =>
  contact.phones.filter((phone) => phone.number.trim().length > 0);

const cleanEmails = (contact: CustomerContactInput) =>
  contact.emails.filter((email) => email.email.trim().length > 0);

const hasContactData = (contact: CustomerContactInput) =>
  contact.name.trim().length > 0 ||
  cleanPhones(contact).length > 0 ||
  cleanEmails(contact).length > 0;

export const normalizeContacts = (contacts: CustomerContactInput[]) =>
  contacts.filter(hasContactData);

type EditorProps = {
  value: CustomerContactInput[];
  onChange: (next: CustomerContactInput[]) => void;
};

export const CustomerContactsEditor = ({ value, onChange }: EditorProps) => {
  const contacts = value ?? [];

  const updateContact = (index: number, patch: Partial<CustomerContactInput>) => {
    onChange(contacts.map((contact, i) => (i === index ? { ...contact, ...patch } : contact)));
  };

  const updatePhone = (
    contactIndex: number,
    phoneIndex: number,
    patch: { number?: string; label?: string },
  ) => {
    onChange(
      contacts.map((contact, i) =>
        i === contactIndex
          ? {
              ...contact,
              phones: contact.phones.map((phone, j) =>
                j === phoneIndex ? { ...phone, ...patch } : phone,
              ),
            }
          : contact,
      ),
    );
  };

  const updateEmail = (
    contactIndex: number,
    emailIndex: number,
    patch: { email?: string; label?: string },
  ) => {
    onChange(
      contacts.map((contact, i) =>
        i === contactIndex
          ? {
              ...contact,
              emails: contact.emails.map((email, j) =>
                j === emailIndex ? { ...email, ...patch } : email,
              ),
            }
          : contact,
      ),
    );
  };

  const addContact = () => {
    onChange([...contacts, createEmptyContact(contacts.length === 0)]);
  };

  const removeContact = (index: number) => {
    const wasPrimary = contacts[index]?.is_primary;
    const next = contacts
      .filter((_, i) => i !== index)
      .map((contact, i) => ({
        ...contact,
        // Si se elimina el principal, el primero restante toma el rol.
        is_primary: wasPrimary && i === 0 ? true : contact.is_primary,
      }));
    onChange(next);
  };

  const setPrimary = (index: number) => {
    onChange(contacts.map((contact, i) => ({ ...contact, is_primary: i === index })));
  };

  const addPhone = (contactIndex: number) => {
    onChange(
      contacts.map((contact, i) =>
        i === contactIndex
          ? { ...contact, phones: [...contact.phones, { number: "", label: "" }] }
          : contact,
      ),
    );
  };

  const removePhone = (contactIndex: number, phoneIndex: number) => {
    onChange(
      contacts.map((contact, i) =>
        i === contactIndex
          ? { ...contact, phones: contact.phones.filter((_, j) => j !== phoneIndex) }
          : contact,
      ),
    );
  };

  const addEmail = (contactIndex: number) => {
    onChange(
      contacts.map((contact, i) =>
        i === contactIndex
          ? { ...contact, emails: [...contact.emails, { email: "", label: "" }] }
          : contact,
      ),
    );
  };

  const removeEmail = (contactIndex: number, emailIndex: number) => {
    onChange(
      contacts.map((contact, i) =>
        i === contactIndex
          ? { ...contact, emails: contact.emails.filter((_, j) => j !== emailIndex) }
          : contact,
      ),
    );
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className={sectionTitleCls}>Contactos</h3>
        <Button
          type="button"
          size="small"
          label="Agregar contacto"
          icon={<Plus size={14} />}
          onClick={addContact}
          className="bg-white! dark:bg-transparent! text-slate-700! dark:text-slate-200! border! border-slate-300! dark:border-neutral-600!"
        />
      </div>

      {contacts.length === 0 ? (
        <p className="m-0! rounded-lg border border-dashed border-slate-300 px-3 py-4 text-center text-xs text-slate-500 dark:border-neutral-600 dark:text-slate-400">
          Este cliente no tiene contactos registrados.
        </p>
      ) : (
        contacts.map((contact, contactIndex) => (
          <div key={contact.contact_id ?? contactIndex} className={contactItemCls}>
            <div className="flex items-start gap-2">
              <div className="grid flex-1 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <InputText
                  label="Nombre"
                  value={contact.name}
                  onChange={(e) => updateContact(contactIndex, { name: e.target.value })}
                  className={inputCls}
                  labelClassName={labelCls}
                />
                <InputText
                  label="Cargo"
                  value={contact.position ?? ""}
                  onChange={(e) => updateContact(contactIndex, { position: e.target.value })}
                  className={inputCls}
                  labelClassName={labelCls}
                />
                <div className="flex items-end pb-1.5">
                  <RadioButton
                    label="Contacto principal"
                    name={`primary-contact-${contact.contact_id ?? contactIndex}`}
                    checked={contact.is_primary}
                    onChange={() => setPrimary(contactIndex)}
                    labelClassName="text-[12px]!"
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeContact(contactIndex)}
                className="mt-1 rounded-md p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                aria-label="Quitar contacto"
              >
                <Trash2 size={14} />
              </button>
            </div>

            <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2">
              <div className="rounded-lg bg-slate-50 p-2 dark:bg-neutral-800/50">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <Phone size={12} /> Teléfonos
                  </span>
                  <button
                    type="button"
                    onClick={() => addPhone(contactIndex)}
                    className="rounded px-1.5 py-0.5 text-[11px] font-medium text-alpac-primary-600 hover:bg-alpac-primary-50 dark:text-alpac-primary-300 dark:hover:bg-alpac-primary-900/20"
                  >
                    + Agregar
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {contact.phones.length === 0 ? (
                    <p className="m-0! text-[11px] text-slate-400">Sin teléfonos.</p>
                  ) : (
                    contact.phones.map((phone, phoneIndex) => (
                      <div key={phoneIndex} className="flex items-end gap-2">
                        <InputText
                          label="Número"
                          value={phone.number}
                          onChange={(e) => updatePhone(contactIndex, phoneIndex, { number: e.target.value })}
                          className={inputCls}
                          labelClassName={labelCls}
                        />
                        <InputText
                          label="Etiqueta"
                          value={phone.label ?? ""}
                          onChange={(e) => updatePhone(contactIndex, phoneIndex, { label: e.target.value })}
                          className={inputCls}
                          labelClassName={labelCls}
                        />
                        <button
                          type="button"
                          onClick={() => removePhone(contactIndex, phoneIndex)}
                          className="mb-1 rounded-md p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                          aria-label="Quitar teléfono"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="rounded-lg bg-slate-50 p-2 dark:bg-neutral-800/50">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    <Mail size={12} /> Correos
                  </span>
                  <button
                    type="button"
                    onClick={() => addEmail(contactIndex)}
                    className="rounded px-1.5 py-0.5 text-[11px] font-medium text-alpac-primary-600 hover:bg-alpac-primary-50 dark:text-alpac-primary-300 dark:hover:bg-alpac-primary-900/20"
                  >
                    + Agregar
                  </button>
                </div>
                <div className="flex flex-col gap-2">
                  {contact.emails.length === 0 ? (
                    <p className="m-0! text-[11px] text-slate-400">Sin correos.</p>
                  ) : (
                    contact.emails.map((email, emailIndex) => (
                      <div key={emailIndex} className="flex items-end gap-2">
                        <InputText
                          label="Correo"
                          type="email"
                          value={email.email}
                          onChange={(e) => updateEmail(contactIndex, emailIndex, { email: e.target.value })}
                          className={inputCls}
                          labelClassName={labelCls}
                        />
                        <InputText
                          label="Etiqueta"
                          value={email.label ?? ""}
                          onChange={(e) => updateEmail(contactIndex, emailIndex, { label: e.target.value })}
                          className={inputCls}
                          labelClassName={labelCls}
                        />
                        <button
                          type="button"
                          onClick={() => removeEmail(contactIndex, emailIndex)}
                          className="mb-1 rounded-md p-1.5 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
                          aria-label="Quitar correo"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
};

type ViewProps = {
  contacts: CustomerContactInput[];
};

export const CustomerContactsView = ({ contacts }: ViewProps) => {
  const visibleContacts = normalizeContacts(contacts);

  if (visibleContacts.length === 0) {
    return <p className="m-0! text-sm text-slate-500 dark:text-slate-400">Sin contactos registrados.</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
      {visibleContacts.map((contact, index) => {
        const phones = cleanPhones(contact);
        const emails = cleanEmails(contact);

        return (
          <div key={contact.contact_id ?? index} className={contactItemCls}>
            <div className="flex flex-wrap items-center gap-2">
              <UserRound size={14} className="text-slate-400" />
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-100">{contact.name}</span>
              {contact.position ? (
                <span className="text-xs text-slate-500 dark:text-slate-400">· {contact.position}</span>
              ) : null}
              {contact.is_primary ? (
                <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                  Principal
                </span>
              ) : null}
            </div>
            {phones.length > 0 || emails.length > 0 ? (
              <div className="mt-2 flex flex-col gap-1">
                {phones.map((phone, phoneIndex) => (
                  <span key={`phone-${phoneIndex}`} className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                    <Phone size={12} className="text-slate-400" />
                    {phone.label ? <span className="text-slate-500 dark:text-slate-400">{phone.label}:</span> : null}
                    {phone.number}
                  </span>
                ))}
                {emails.map((email, emailIndex) => (
                  <span key={`email-${emailIndex}`} className="inline-flex items-center gap-1.5 break-all text-xs text-slate-600 dark:text-slate-300">
                    <Mail size={12} className="text-slate-400" />
                    {email.label ? <span className="text-slate-500 dark:text-slate-400">{email.label}:</span> : null}
                    {email.email}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
};
