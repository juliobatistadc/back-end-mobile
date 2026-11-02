# GUIA COMPLETO --- MYSQL MASTER E RÉPLICAS NO WINDOWS

**Criação de instâncias independentes, serviços, arquivos my.ini,
usuários, GTID, replicação e validação com Sequelize**

**Objetivo:** configurar três instâncias MySQL 8.0 na mesma máquina
Windows: uma instância Master na porta 3309 e duas réplicas de leitura
nas portas 3307 e 3308. A aplicação escreve no Master e pode distribuir
leituras entre as réplicas por meio do recurso de replicação do
Sequelize.

**Importante:** este guia descreve uma implantação nova, com diretórios
de dados independentes e bancos de aplicação inicialmente vazios nas
réplicas. Se as instâncias já contiverem dados importantes, não apague
nem sobrescreva os diretórios: faça backup e adapte a etapa de
sincronização.

  Instância          Porta   server-id Função
  ---------------- ------- ----------- -------------------------------------------
  Master              3309           4 Leitura e escrita; origem dos binlogs
  Réplica 1           3307           2 Somente leitura; recebe eventos do Master
  Réplica 2           3308           3 Somente leitura; recebe eventos do Master
  Instância 3306      3306         --- Não utilizada neste cenário

**Conceito essencial:** são três servidores MySQL independentes, cada um
com seu próprio processo/serviço, arquivo de configuração, diretório de
dados e porta TCP. A replicação não é feita pelo Sequelize: é o próprio
MySQL que copia e aplica as transações do Master nas réplicas.

## 1. Planejamento e pré-requisitos

-   MySQL Server 8.0 instalado no Windows. O exemplo usa o diretório de
    instalação: `C:/Program Files/MySQL/MySQL Server 8.0`.
-   MySQL Workbench instalado para criar conexões gráficas e executar
    SQL.
-   Acesso administrativo ao Windows para criar diretórios, registrar
    serviços e iniciar/parar serviços.
-   Use senhas próprias e fortes. As senhas ilustrativas deste documento
    devem ser substituídas.

Antes de começar, confirme o caminho real do executável `mysqld.exe`.
Normalmente:

``` text
C:\Program Files\MySQL\MySQL Server 8.0\bin\mysqld.exe
C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe
```

Abra o Prompt de Comando ou PowerShell como Administrador para as
operações de sistema. Nos comandos abaixo, caminhos entre aspas evitam
problemas com espaços.

## 2. Criar os diretórios independentes

Cada instância precisa de um `datadir` exclusivo. Nunca aponte duas
instâncias para a mesma pasta Data.

``` bat
mkdir C:\MySQL3309
mkdir C:\MySQL3309\Data
mkdir C:\MySQL3307
mkdir C:\MySQL3307\Data
mkdir C:\MySQL3308
mkdir C:\MySQL3308\Data
```

Estrutura esperada:

``` text
C:\
 ├─ MySQL3309\
 │   └─ Data\
 ├─ MySQL3307\
 │   └─ Data\
 └─ MySQL3308\
     └─ Data\
```

Permissões: o usuário Windows que executa os serviços MySQL precisa ter
permissão de leitura e gravação nos respectivos diretórios. Se os
serviços forem executados com uma conta dedicada, conceda a ela acesso
às três pastas. Não copie a pasta Data de uma instância ativa para outra
como método de clonagem.

## 3. Criar os arquivos de configuração my.ini

Crie um arquivo `my.ini` separado para cada instância. Salve-os, por
exemplo, em `C:\MySQL3309\my.ini`, `C:\MySQL3307\my.ini` e
`C:\MySQL3308\my.ini`. A seção `[mysqld]` contém as opções do servidor.

### 3.1 Master --- C:`\MySQL3309`{=tex}`\my`{=tex}.ini

``` ini
[mysqld]
basedir="C:/Program Files/MySQL/MySQL Server 8.0"
datadir="C:/MySQL3309/Data"
port=3309
server-id=4

log_bin=mysql-bin
binlog_format=ROW

gtid_mode=ON
enforce_gtid_consistency=ON

innodb_flush_log_at_trx_commit=1
sync_binlog=1
```

O Master não deve ter `read_only` nem `super_read_only` ativados. Ele é
o destino das operações de escrita da aplicação e a origem da
replicação.

### 3.2 Réplica 1 --- C:`\MySQL3307`{=tex}`\my`{=tex}.ini

``` ini
[mysqld]
basedir="C:/Program Files/MySQL/MySQL Server 8.0"
datadir="C:/MySQL3307/Data"
port=3307
server-id=2

log_bin=mysql-bin
log_replica_updates=ON
binlog_format=ROW

gtid_mode=ON
enforce_gtid_consistency=ON

read_only=ON
super_read_only=ON
```

### 3.3 Réplica 2 --- C:`\MySQL3308`{=tex}`\my`{=tex}.ini

``` ini
[mysqld]
basedir="C:/Program Files/MySQL/MySQL Server 8.0"
datadir="C:/MySQL3308/Data"
port=3308
server-id=3

log_bin=mysql-bin
log_replica_updates=ON
binlog_format=ROW

gtid_mode=ON
enforce_gtid_consistency=ON

read_only=ON
super_read_only=ON
```

**Função das opções:**

-   **port:** porta TCP exclusiva de cada processo.
-   **server-id:** identificador numérico único no ambiente de
    replicação. Não repita valores.
-   **log_bin:** ativa o binary log, registro das alterações que o
    Master envia.
-   **binlog_format=ROW:** registra alterações em formato de linhas,
    adequado para replicação.
-   **gtid_mode=ON** e **enforce_gtid_consistency=ON:** habilitam GTID e
    exigem transações compatíveis com GTID.
-   **log_replica_updates=ON:** faz a réplica registrar no próprio
    binlog as atualizações recebidas; útil se ela vier a servir de
    origem para outra réplica.
-   **read_only=ON** e **super_read_only=ON:** protegem a réplica contra
    escritas comuns e também contra escritas de usuários privilegiados,
    com exceções internas do MySQL.

A grafia `log_replica_updates` é a nomenclatura atual do MySQL 8.0. Em
algumas versões/documentações antigas aparece `log_slave_updates`.

## 4. Inicializar cada diretório de dados

A inicialização cria os arquivos internos do MySQL em cada `datadir`.
Faça isso somente se as pastas Data forem novas e vazias. Não execute
novamente sobre uma instância já inicializada.

``` bat
cd /d "C:\Program Files\MySQL\MySQL Server 8.0\bin"

mysqld --defaults-file="C:\MySQL3309\my.ini" --initialize --console
mysqld --defaults-file="C:\MySQL3307\my.ini" --initialize --console
mysqld --defaults-file="C:\MySQL3308\my.ini" --initialize --console
```

O parâmetro `--defaults-file` deve aparecer logo após `mysqld`. Durante
a inicialização, o MySQL pode gerar uma senha temporária para o usuário
`root` e exibi-la no console ou no log de erro. Guarde a senha de cada
instância separadamente.

Se o comando informar que a pasta não está vazia ou já contém arquivos
do sistema, pare. Não remova arquivos às cegas. Confirme se a instância
já foi inicializada.

## 5. Registrar as três instâncias como serviços do Windows

Ainda no terminal executado como Administrador, registre cada instância
como um serviço independente. Use nomes diferentes:

``` bat
mysqld --install MySQL3309 --defaults-file="C:\MySQL3309\my.ini"
mysqld --install MySQL3307 --defaults-file="C:\MySQL3307\my.ini"
mysqld --install MySQL3308 --defaults-file="C:\MySQL3308\my.ini"
```

Se sua versão do executável exigir a ordem dos parâmetros de instalação
de forma diferente, consulte `mysqld --help`/`mysqld --verbose --help`
ou a documentação correspondente à versão instalada. O importante é que
cada serviço carregue seu próprio `my.ini`.

Inicie os serviços:

``` bat
net start MySQL3309
net start MySQL3307
net start MySQL3308
```

Para parar uma instância:

``` bat
net stop MySQL3309
net stop MySQL3307
net stop MySQL3308
```

Verifique no Gerenciador de Serviços do Windows (`services.msc`) se os
três serviços aparecem e estão em execução. Se algum falhar, consulte o
arquivo `.err` dentro do respectivo `datadir` ou o caminho de log
configurado.

## 6. Criar as conexões no MySQL Workbench

No Workbench, clique no ícone **+** ao lado de MySQL Connections. Crie
uma conexão para cada instância:

  Nome da conexão      Hostname      Port Username
  -------------------- ----------- ------ ----------
  MySQL Master 3309    127.0.0.1     3309 root
  MySQL Replica 3307   127.0.0.1     3307 root
  MySQL Replica 3308   127.0.0.1     3308 root

-   Connection Method: Standard (TCP/IP).
-   Hostname: `127.0.0.1`.
-   Port: a porta da instância correspondente.
-   Username: `root` (na configuração inicial).
-   Clique em **Store in Vault...** para guardar a senha, se desejar;
    depois use **Test Connection**.

As três conexões do Workbench são apenas atalhos de cliente. Criar uma
conexão no Workbench não cria um servidor MySQL: os serviços e as
instâncias já precisam estar funcionando.

## 7. Configurar as senhas administrativas

Conecte-se a cada instância usando sua porta e a senha temporária gerada
durante a inicialização. O MySQL normalmente exige a troca da senha
antes de executar outras operações.

``` sql
ALTER USER 'root'@'localhost' IDENTIFIED BY 'SENHA_FORTE_E_EXCLUSIVA';
```

Execute a instrução em cada instância. Se o usuário `root` tiver outro
host associado, confirme com:

``` sql
SELECT user, host
FROM mysql.user
WHERE user = 'root';
```

Não use a mesma senha ilustrativa deste documento. Evite usar `root` na
aplicação ou na replicação.

## 8. Verificar que cada instância está usando sua configuração

Conecte-se individualmente às portas 3309, 3307 e 3308. Execute em cada
uma:

``` sql
SELECT
    @@hostname AS hostname,
    @@port AS porta,
    @@server_id AS server_id,
    @@datadir AS diretorio_dados,
    @@log_bin AS log_bin,
    @@gtid_mode AS gtid_mode,
    @@enforce_gtid_consistency AS enforce_gtid_consistency,
    @@read_only AS read_only,
    @@super_read_only AS super_read_only;
```

Resultados esperados:

  Variável                   Master 3309   Réplica 3307   Réplica 3308
  -------------------------- ------------- -------------- --------------
  port                       3309          3307           3308
  server_id                  4             2              3
  log_bin                    1 / ON        1 / ON         1 / ON
  gtid_mode                  ON            ON             ON
  enforce_gtid_consistency   ON            ON             ON
  read_only                  OFF           ON             ON
  super_read_only            OFF           ON             ON

Confirme também o `datadir`: deve terminar em `MySQL3309\Data`,
`MySQL3307\Data` ou `MySQL3308\Data`, conforme a conexão. Se a porta,
`server_id` ou `datadir` estiver incorreto, pare e corrija o
`my.ini`/serviço antes de continuar.

## 9. Criar o usuário de replicação no Master

Faça esta etapa somente na conexão Master 3309. Crie um usuário
dedicado, com permissão de replicação, sem conceder privilégios
administrativos desnecessários.

``` sql
CREATE USER 'replication'@'127.0.0.1'
IDENTIFIED BY 'SUBSTITUA_POR_UMA_SENHA_FORTE';

GRANT REPLICATION SLAVE ON *.*
TO 'replication'@'127.0.0.1';

SHOW GRANTS FOR 'replication'@'127.0.0.1';
```

Em versões atuais, o privilégio ainda é chamado `REPLICATION SLAVE` na
sintaxe SQL, embora a terminologia da interface tenha mudado para
source/replica. Se as conexões forem feitas por outro endereço, o host
do usuário deve corresponder ao endereço de origem visto pelo Master.
Para este cenário local, foi usado `127.0.0.1`.

O usuário `replication` é utilizado pelas réplicas para se conectarem ao
Master. Não é o usuário que a aplicação Sequelize utiliza.

## 10. Criar o banco e as tabelas somente no Master

O banco de aplicação deve ser criado no Master (3309), não manualmente
nas réplicas. A replicação propagará o `CREATE DATABASE`,
`CREATE TABLE`, `INSERT`, `UPDATE` e `DELETE` às réplicas.

``` sql
-- Executar somente na conexão Master 3309:
CREATE DATABASE academia;

USE academia;

-- Exemplo de tabela:
CREATE TABLE exemplo (
    id INT AUTO_INCREMENT PRIMARY KEY,
    descricao VARCHAR(100) NOT NULL
);

INSERT INTO exemplo (descricao)
VALUES ('Registro criado no Master');
```

O exemplo de tabela serve apenas para teste. Substitua pela estrutura
real da aplicação. Não execute `CREATE DATABASE academia` nas conexões
3307 ou 3308.

Se o Master já contém dados antes de configurar a replicação, não basta
iniciar a replicação do zero: as réplicas precisam receber uma cópia
consistente dos dados e do estado GTID. Nesse caso, faça backup
consistente do Master, restaure nas réplicas e configure o
posicionamento GTID conforme o procedimento de backup/restore da versão
instalada. Não misture esse procedimento com uma configuração nova sem
planejar a sincronização.

## 11. Preparar as réplicas antes de iniciar

Conecte-se à réplica 3307 e depois à 3308. Verifique se o banco
`academia` não existe:

``` sql
SHOW DATABASES LIKE 'academia';
```

O resultado esperado é zero linhas. Se o banco existir e for apenas um
banco vazio criado manualmente durante os testes, ele pode ser removido
antes de iniciar a aplicação da replicação. Se houver dados, faça backup
e confirme que podem ser descartados antes de qualquer `DROP`.

Se precisar remover um banco vazio criado por engano, a proteção
read-only deve ser desativada temporariamente na própria réplica, com
uma conta administrativa:

``` sql
SET GLOBAL super_read_only = OFF;
SET GLOBAL read_only = OFF;

DROP DATABASE academia;

SET GLOBAL read_only = ON;
SET GLOBAL super_read_only = ON;
```

Execute somente se tiver certeza de que o banco pode ser apagado. A
desativação é temporária; reative imediatamente. Não deixe a réplica
aberta para escrita.

Atenção: se a réplica já tiver iniciado a replicação e parado em um
erro, remover o banco conflitante não significa que o SQL applier será
retomado sozinho. Depois da correção, será necessário `START REPLICA` e
validar o status.

## 12. Configurar a origem da replicação em cada réplica

Execute primeiro na conexão 3307 e depois, separadamente, na conexão
3308. Use a senha real definida para o usuário `replication` no Master.

``` sql
CHANGE REPLICATION SOURCE TO
    SOURCE_HOST = '127.0.0.1',
    SOURCE_PORT = 3309,
    SOURCE_USER = 'replication',
    SOURCE_PASSWORD = 'SUBSTITUA_PELA_SENHA_DO_USUARIO',
    SOURCE_AUTO_POSITION = 1,
    GET_SOURCE_PUBLIC_KEY = 1;
```

`SOURCE_AUTO_POSITION=1` usa GTID para que a réplica solicite ao Master
as transações que ainda não executou. `GET_SOURCE_PUBLIC_KEY=1` pode ser
necessário para autenticação `caching_sha2_password` sem TLS em conexões
locais de teste. Em ambientes de produção, prefira configurar TLS em vez
de depender da troca de chave pública sem criptografia.

Inicie a replicação em cada réplica:

``` sql
START REPLICA;
```

Execute `START REPLICA` na 3307 e na 3308. Não execute esse comando no
Master.

## 13. Verificar o estado da replicação

Em cada réplica, execute:

``` sql
SHOW REPLICA STATUS;
```

No MySQL Workbench use `SHOW REPLICA STATUS;` com ponto e vírgula. A
forma `SHOW REPLICA STATUS\G` é um formato de saída usado no cliente de
terminal mysql e pode gerar erro no editor SQL do Workbench.

Campos essenciais:

  Campo                 Esperado    Significado
  --------------------- ----------- ------------------------------------
  Source_Host           127.0.0.1   Endereço do Master
  Source_Port           3309        Porta do Master
  Auto_Position         1           GTID automático ativo
  Replica_IO_Running    Yes         Conexão e leitura do binlog ativas
  Replica_SQL_Running   Yes         Aplicação das transações ativa
  Last_IO_Error         vazio       Sem erro no receptor de eventos
  Last_SQL_Error        vazio       Sem erro ao aplicar eventos

Os dois campos `Replica_IO_Running` e `Replica_SQL_Running` devem estar
como `Yes`. Se um estiver `No`, a replicação não está saudável. Leia o
erro completo antes de tentar corrigir.

## 14. Consultar erros detalhados do worker

Se o status mostrar que o Coordinator parou por erro em um worker,
consulte a mensagem real do worker na réplica afetada:

``` sql
SELECT
    WORKER_ID,
    LAST_ERROR_NUMBER,
    LAST_ERROR_MESSAGE,
    LAST_ERROR_TIMESTAMP
FROM performance_schema.replication_applier_status_by_worker;
```

A mensagem do Coordinator costuma ser apenas um resumo. A tabela
`replication_applier_status_by_worker` mostra o erro que realmente fez a
transação falhar.

Exemplo do problema ocorrido neste ambiente:
`Can't create database 'academia'; database exists`. Isso significa que
a réplica já tinha um banco com esse nome quando recebeu do Master o
evento `CREATE DATABASE academia`. A solução é remover o conflito de
forma segura, sem apagar dados necessários, e então retomar a aplicação.

``` sql
-- Depois de corrigir a causa do erro, na réplica afetada:
START REPLICA;

SHOW REPLICA STATUS;
```

Não use `RESET REPLICA`, `RESET MASTER`, nem pule GTIDs/transações como
tentativa genérica de corrigir erros. Essas operações podem descartar
metadados ou criar divergência entre Master e réplicas. Só use um reset
como parte de um procedimento de reconstrução planejado.

## 15. Testar a propagação

Com as duas réplicas saudáveis, faça o teste no Master 3309:

``` sql
USE academia;

INSERT INTO exemplo (descricao)
VALUES ('Teste de replicação');

SELECT * FROM exemplo;
```

Depois, conecte-se à 3307 e à 3308 e execute:

``` sql
USE academia;

SELECT * FROM exemplo;
```

O registro deve aparecer nas duas réplicas. A replicação é normalmente
assíncrona: pode haver um pequeno atraso. Não presuma que a escrita está
imediatamente visível em uma réplica no mesmo instante em que o Master
confirma a transação.

## 16. Como o Sequelize escolhe Master e réplicas

O Sequelize oferece configuração de pool de replicação. A configuração
separa conexões de leitura (`read`) e escrita (`write`). Isso não cria
nem mantém a replicação MySQL; apenas escolhe a qual instância conectar
para cada tipo de consulta.

``` js
import Sequelize from "sequelize";

const dbName = process.env.DB_NAME;
const dbUser = process.env.DB_USER;
const dbHost = process.env.DB_HOST;
const dbPassword = process.env.DB_PASSWORD;

const sequelize = new Sequelize(dbName, null, null, {
  dialect: "mysql",
  password: dbPassword,
  replication: {
    read: [
      {
        host: dbHost,
        port: Number(process.env.DB_PORT_READER1),
        username: dbUser,
        password: dbPassword,
      },
      {
        host: dbHost,
        port: Number(process.env.DB_PORT_READER2),
        username: dbUser,
        password: dbPassword,
      },
    ],
    write: {
      host: dbHost,
      port: Number(process.env.DB_PORT_WRITER),
      username: dbUser,
      password: dbPassword,
    },
    pool: {
      max: 10,
      min: 0,
      idle: 10000,
    },
  },
});

export default sequelize;
```

Arquivo `.env` de exemplo:

``` dotenv
DB_NAME=academia
DB_USER=app_user
DB_PASSWORD=senha_forte_da_aplicacao
DB_HOST=127.0.0.1

DB_PORT_WRITER=3309
DB_PORT_READER1=3307
DB_PORT_READER2=3308
```

Crie o usuário da aplicação no Master e conceda apenas os privilégios
necessários ao banco `academia`. Como a replicação propaga a criação do
usuário e as concessões, faça isso no Master; confirme a propagação
antes de testar a aplicação.

``` sql
-- Executar no Master 3309:
CREATE USER 'app_user'@'127.0.0.1'
IDENTIFIED BY 'SENHA_FORTE_DA_APLICACAO';

GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, DROP
ON academia.*
TO 'app_user'@'127.0.0.1';

SHOW GRANTS FOR 'app_user'@'127.0.0.1';
```

Ajuste os privilégios ao que a aplicação realmente precisa. Se o
Sequelize executar `sync()`/DDL, o usuário precisa dos privilégios de
DDL adequados no Master. Em produção, é melhor executar migrações
controladas do que usar `sync({ alter: true })` automaticamente ao
iniciar a aplicação.

Atenção: consultas de leitura são direcionadas ao pool `read`; comandos
de escrita e operações que exigem conexão de escrita vão ao Master. Para
uma leitura imediatamente consistente após uma escrita, pode ser
necessário executar a leitura na conexão de escrita/usar uma transação,
pois a réplica pode estar atrasada.

## 17. Estado final esperado

  -----------------------------------------------------------------------
  Item              Master 3309       Réplica 3307      Réplica 3308
  ----------------- ----------------- ----------------- -----------------
  Serviço Windows   Em execução       Em execução       Em execução

  Porta             3309              3307              3308

  server-id         4                 2                 3

  Banco academia    Criado            Recebido via      Recebido via
                                      replicação        replicação

  read_only         OFF               ON                ON

  super_read_only   OFF               ON                ON

  Replica IO/SQL    Não se aplica     Yes / Yes         Yes / Yes

  Papel da          Escrita           Leitura           Leitura
  aplicação                                             
  -----------------------------------------------------------------------

## 18. Checklist de diagnóstico

-   A conexão Workbench aponta para a porta correta?
-   O serviço Windows correto está em execução?
-   Cada serviço carrega o `my.ini` correspondente?
-   O `@@datadir` confirma a pasta exclusiva da instância?
-   Os três `server_id` são diferentes?
-   Master tem `log_bin=ON`, GTID=ON e `read_only=OFF`?
-   Réplicas têm GTID=ON, `read_only=ON` e `super_read_only=ON`?
-   O usuário `replication` existe no Master com host compatível e
    privilégio `REPLICATION SLAVE`?
-   A origem configurada nas réplicas aponta para `127.0.0.1:3309`?
-   `Replica_IO_Running` e `Replica_SQL_Running` estão ambos como `Yes`?
-   O banco de aplicação foi criado somente no Master?
-   O banco/tabelas e usuários necessários chegaram às réplicas pela
    replicação?
-   A aplicação usa porta 3309 para escrita e 3307/3308 para leitura?

## 19. Observações de segurança e operação

-   Esta topologia local é apropriada para estudo e testes. Em produção,
    use hosts/contas de serviço adequados, firewall, TLS, senhas fortes
    e backups testados.
-   A replicação assíncrona não substitui backup. Um `DROP` ou `UPDATE`
    incorreto no Master também será replicado.
-   Não permita escrita normal nas réplicas. Se precisar alterar dados
    nelas para manutenção, documente a operação e reative
    `read_only`/`super_read_only` imediatamente.
-   Monitore atraso de replicação, erros de IO/SQL, espaço em disco e
    disponibilidade dos serviços.
-   A replicação não distribui automaticamente consultas entre
    servidores fora da aplicação. O Sequelize escolhe o pool conforme a
    configuração.
-   Para reconstruir uma réplica, o caminho mais seguro é preparar uma
    cópia consistente do Master, restaurar o estado e configurar GTID
    corretamente. Não tente corrigir divergências grandes com comandos
    de reset improvisados.

## 20. Nota específica sobre o erro encontrado durante a configuração

O erro observado foi
`Can't create database 'academia'; database exists`, seguido da mensagem
do Coordinator informando falha no Worker 1. O evento de criação do
banco chegou à réplica, mas não pôde ser aplicado porque o nome já
existia localmente. Isso demonstra por que o banco de aplicação deve ser
criado no Master e não manualmente nas réplicas.

Depois de remover o banco conflitante de forma segura, o procedimento
correto é iniciar novamente a réplica afetada com `START REPLICA` e
verificar `SHOW REPLICA STATUS`. Se houver novo erro, consulte
`performance_schema.replication_applier_status_by_worker` e trate a
causa específica. Não basta olhar apenas a mensagem resumida do
Coordinator.

*Fim do guia.*
