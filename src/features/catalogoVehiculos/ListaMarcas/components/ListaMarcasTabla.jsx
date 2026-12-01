import { Table, Text } from "@mantine/core";

const COLUMNS = ["Nombre", "Acciones"];

const ListaMarcasTabla = ({ items = [], getActions }) => {
  return (
    <Table.ScrollContainer minWidth={480}>
      <Table stickyHeader highlightOnHover verticalSpacing="xs" horizontalSpacing="xs">
        <Table.Thead>
          <Table.Tr>
            {COLUMNS.map((column) => (
              <Table.Th key={column} w={column === "Acciones" ? 100 : undefined}>
                {column}
              </Table.Th>
            ))}
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {items.map((item) => {
            const nombre = item.nombre || "Sin nombre";

            return (
              <Table.Tr key={item.id}>
                <Table.Td>
                  <Text size="sm" fw={600}>
                    {nombre}
                  </Text>
                </Table.Td>

                <Table.Td>{getActions(item)}</Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>
    </Table.ScrollContainer>
  );
};

export default ListaMarcasTabla;
