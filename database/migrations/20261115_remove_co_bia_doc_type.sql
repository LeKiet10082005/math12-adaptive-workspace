USE EdtechMath12;
GO

SET XACT_ABORT ON;
GO

IF OBJECT_ID(N'dbo.Documents', N'U') IS NULL
BEGIN
    ;THROW 51000, 'dbo.Documents does not exist. Run database/schema.sql first.', 1;
END;

IF EXISTS (SELECT 1 FROM dbo.Documents WHERE DocType = 'co_bia')
BEGIN
    ;THROW 51001, 'Documents still contain co_bia rows. Review and remove or migrate those records before rerunning this migration.', 1;
END;

BEGIN TRANSACTION;

IF EXISTS (
    SELECT 1
    FROM sys.check_constraints
    WHERE parent_object_id = OBJECT_ID(N'dbo.Documents')
      AND name = N'CK_Documents_Type'
)
BEGIN
    ALTER TABLE dbo.Documents DROP CONSTRAINT CK_Documents_Type;
END;

ALTER TABLE dbo.Documents WITH CHECK
ADD CONSTRAINT CK_Documents_Type CHECK (DocType IN
    ('nen_tang', 'luyen_tap', 'dap_an_nen_tang', 'dap_an_luyen_tap'));

ALTER TABLE dbo.Documents CHECK CONSTRAINT CK_Documents_Type;

COMMIT TRANSACTION;
GO
