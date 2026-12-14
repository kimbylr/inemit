import { FC, PropsWithChildren } from 'react';

export const Explainer = () => (
  <>
    <p className="mb-4 text-xs leading-relaxed">
      <strong>Vokabeln selbst erfassen ist sinnvoll.</strong> Das Ausdenken einer Aufgabe verankert
      das Wort ein erstes Mal. Und es verhindert, dass du Lernzeit mit vorgesetzten Vokabeln
      vergeudest, die du schon beherrschst.
    </p>
    <hr />
    <p className="text-xs">Einige Tipps für den grössten Lerneffekt:</p>
    <ul className="actual-list">
      <li>
        <strong>Kontext</strong>: Am besten funktionieren Aufgaben, die das Lernmaterial in einen
        Kontext stellen, also z.B. in einem Satz oder Ausdruck verwenden.
      </li>
      <li>
        <strong>Bilder</strong> unterstützen den immersiven Effekt.
      </li>
      <li>
        <strong>Synonyme</strong> haben den Vorteil, dass die Verknüpfungen <em>innerhalb</em> der
        Lernsprache verstärkt werden (und nicht zu deiner Muttersprache). Mit <Char>=</Char> oder{' '}
        <Char>≈</Char> eingeleitete Abfragen werden als Synonyme erkannt.
      </li>
    </ul>
  </>
);

const Char: FC<PropsWithChildren> = ({ children }) => (
  <span className="bg-gray-95 rounded-sm px-1.5 mx-1">{children}</span>
);
